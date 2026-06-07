const {
    getHindsightStatus,
    getTeamIntelligence,
    listRules,
    state,
    updateHindsightStatus,
} = require('./store');

const HINDSIGHT_BASE_URL = process.env.HINDSIGHT_BASE_URL || 'https://api.hindsight.vectorize.io';
const HINDSIGHT_API_KEY = process.env.HINDSIGHT_API_KEY;
const HINDSIGHT_BANK_ID = process.env.HINDSIGHT_BANK_ID || 'hyperreview-ai';

const keywordMap = [
    { words: ['dto', 'class', 'username', 'email', 'password', 'body', 'validate', 'decorator'], category: 'Validation' },
    { words: ['controller', 'service', 'repository', 'supabase', 'prisma', 'query', 'db', 'database', 'pool'], category: 'Architecture' },
    { words: ['jwt', 'token', 'auth', 'password', 'secret', 'permission', 'guard', 'middleware'], category: 'Security' },
    { words: ['test', 'jest', 'expect', 'mock', 'coverage'], category: 'Testing' },
];

function isHindsightConfigured() {
    const configured = Boolean(HINDSIGHT_API_KEY && HINDSIGHT_API_KEY.length > 10 && HINDSIGHT_BANK_ID);
    updateHindsightStatus(configured, configured ? null : 'HINDSIGHT_API_KEY not set or invalid');
    return configured;
}

async function hindsightRequest(path, options = {}) {
    if (!isHindsightConfigured()) {
        return null;
    }

    const response = await fetch(`${HINDSIGHT_BASE_URL}${path}`, {
        ...options,
        headers: {
            Authorization: `Bearer ${HINDSIGHT_API_KEY}`,
            'Content-Type': 'application/json',
            ...(options.headers || {}),
        },
    });

    if (!response.ok) {
        const text = await response.text();
        updateHindsightStatus(false, `Hindsight API failed: ${response.status}`);
        throw new Error(`Hindsight API failed (${response.status}): ${text}`);
    }

    updateHindsightStatus(true);
    return response.json();
}

async function retainMemory(content, context = 'HyperReview AI coding memory') {
    return hindsightRequest(`/v1/default/banks/${HINDSIGHT_BANK_ID}/memories`, {
        method: 'POST',
        body: JSON.stringify({
            items: [
                {
                    content,
                    context,
                    timestamp: new Date().toISOString(),
                },
            ],
            async: false,
        }),
    });
}

async function recallHindsightMemories(query) {
    const result = await hindsightRequest(`/v1/default/banks/${HINDSIGHT_BANK_ID}/memories/recall`, {
        method: 'POST',
        body: JSON.stringify({
            query,
            budget: 'mid',
            max_tokens: 2048,
        }),
    });

    return result?.results || [];
}

function normalizeHindsightMemory(memory, index) {
    const text = memory.text || memory.content || '';
    const title = text.length > 78 ? `${text.slice(0, 75)}...` : text;
    const similarity = 100 - index * 7;

    return {
        id: memory.id || `hindsight-${index}`,
        title,
        category: memory.type || 'hindsight',
        description: text,
        accepted: 0,
        rejected: 0,
        confidence: 95,
        relevance: similarity,
        semantic_similarity: similarity,
        why_matched: 'Hindsight recall returned this memory as semantically related to the current PR diff.',
        matching_code_pattern: 'Semantic match from Hindsight memory recall',
        historical_review_references: memory.entities || [],
        historical_examples: [text],
        source: 'hindsight',
        vector_embedding: true,
        mentioned_at: memory.mentioned_at,
        entities: memory.entities || [],
    };
}

function scoreRule(rule, text) {
    const normalized = text.toLowerCase();
    const keywordGroup = keywordMap.find((group) => group.category === rule.category);
    const keywordScore = keywordGroup
        ? keywordGroup.words.filter((word) => normalized.includes(word)).length * 12
        : 0;
    const titleScore = rule.title
        .toLowerCase()
        .split(/\W+/)
        .filter((word) => word.length > 3 && normalized.includes(word)).length * 8;
    const confidenceScore = rule.confidence / 5;
    const frequencyScore = Math.min(20, rule.accepted * 1.2);

    return keywordScore + titleScore + confidenceScore + frequencyScore;
}

function retrieveLocalMemories({ diff = '', repository = 'TrioVision' }) {
    const rankedRules = listRules()
        .map((rule) => {
            const relevance = Math.round(scoreRule(rule, diff));
            return {
                ...rule,
                relevance,
                semantic_similarity: Math.min(99, relevance + 8),
                why_matched: buildMatchExplanation(rule, diff, relevance),
                historical_review_references: rule.created_by_reviews || rule.evidence || [],
                source: 'local_fallback',
            };
        })
        .filter((rule) => rule.relevance >= 18)
        .sort((a, b) => b.relevance - a.relevance)
        .slice(0, 5);

    return {
        repository,
        memories: rankedRules,
        architecture_decisions: state.architecture_decisions,
        provider: 'local_fallback',
        is_fallback: true,
        hindsight_status: getHindsightStatus(),
    };
}

function buildMatchExplanation(rule, diff, relevance) {
    const normalized = diff.toLowerCase();
    const pattern = rule.matching_code_pattern || 'team convention pattern';
    const categoryHit = normalized.includes(rule.category.toLowerCase());
    const evidence = (rule.evidence || []).slice(0, 2).join(', ');

    return [
        `Matched ${rule.id} because the PR resembles pattern: ${pattern}.`,
        categoryHit ? `The diff mentions ${rule.category}.` : `Keyword and frequency scoring produced relevance ${relevance}.`,
        evidence ? `Historical evidence: ${evidence}.` : '',
    ].filter(Boolean).join(' ');
}

async function retrieveMemories({ diff = '', repository = 'TrioVision' }) {
    if (isHindsightConfigured()) {
        try {
            const query = [
                `Repository: ${repository}`,
                'Find coding standards, architecture decisions, accepted review suggestions, rejected review suggestions, and team preferences relevant to this code change.',
                diff,
            ].join('\n\n');
            const memories = await recallHindsightMemories(query);

            if (memories.length > 0) {
                return {
                    repository,
                    provider: 'hindsight',
                    is_fallback: false,
                    memories: memories.slice(0, 5).map(normalizeHindsightMemory),
                    architecture_decisions: state.architecture_decisions,
                    hindsight_status: getHindsightStatus(),
                };
            }
        } catch (error) {
            return {
                ...retrieveLocalMemories({ diff, repository }),
                provider: 'local_fallback',
                is_fallback: true,
                hindsight_status: getHindsightStatus(),
                warning: error.message,
            };
        }
    }

    return {
        ...retrieveLocalMemories({ diff, repository }),
        provider: 'local_fallback',
        is_fallback: true,
        hindsight_status: getHindsightStatus(),
    };
}

function summarizeTeamDna() {
    const rules = listRules();

    return {
        validation: rules.find((rule) => rule.category === 'Validation')?.title || 'Validate request inputs',
        architecture: rules.find((rule) => rule.category === 'Architecture')?.title || 'Use clear service boundaries',
        authentication: rules.find((rule) => rule.category === 'Security')?.title || 'Use JWT for protected routes',
        testing: rules.find((rule) => rule.category === 'Testing')?.title || 'Cover service behavior with Jest',
        standards: rules,
        architecture_decisions: state.architecture_decisions,
        intelligence: getTeamIntelligence(),
    };
}

async function seedHindsightMemories() {
    if (!isHindsightConfigured()) {
        return {
            provider: 'local_fallback',
            seeded: false,
            message: 'Add HINDSIGHT_API_KEY and HINDSIGHT_BANK_ID to backend/.env to seed Hindsight Cloud.',
        };
    }

    const seedItems = [
        'HyperReview AI learned this coding standard: Always validate DTO fields with class-validator decorators. This suggestion was accepted 15 times and rejected 1 time. Confidence is 88%.',
        'HyperReview AI learned this architecture decision: Use Repository Pattern. Database queries should stay inside repository modules, not controllers.',
        'HyperReview AI learned this security standard: Private routes should be protected with JWT guards or middleware before business logic runs.',
        'HyperReview AI learned this testing standard: Core service behavior should have focused Jest tests for success and failure paths.',
    ];

    const results = [];
    for (const item of seedItems) {
        results.push(await retainMemory(item, 'Initial HyperReview AI demo memory seed'));
    }

    return {
        provider: 'hindsight',
        seeded: true,
        count: seedItems.length,
        results,
    };
}

module.exports = {
    isHindsightConfigured,
    getHindsightStatus,
    retainMemory,
    retrieveMemories,
    summarizeTeamDna,
    seedHindsightMemories,
};
