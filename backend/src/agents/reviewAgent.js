const crypto = require('crypto');
const { askGroq } = require('../services/groq');
const { getHindsightStatus, nowIso } = require('../services/store');
const { runReviewSwarm } = require('./orchestrator');

function buildFallbackSuggestions(diff, memories) {
    const normalized = diff.toLowerCase();
    const suggestions = [];

    if (normalized.includes('createuserdto') || /username\s*:\s*string/.test(normalized) || /email\s*:\s*string/.test(normalized)) {
        suggestions.push({
            id: crypto.randomUUID(),
            rule_id: 'rule-dto-validation',
            issue: 'DTO fields are missing validation decorators',
            severity: 'High',
            explanation: 'The team repeatedly accepts DTO validation feedback, and this input can reach the API without type or format checks.',
            suggested_fix: 'Add class-validator decorators such as @IsString(), @IsEmail(), and @MinLength() to the DTO fields.',
            memory_reason: 'Team accepted DTO validation guidance 15 times previously.',
        });
    }

    if (normalized.includes('req.headers.authorization') || normalized.includes('password') || normalized.includes('token')) {
        suggestions.push({
            id: crypto.randomUUID(),
            rule_id: 'rule-jwt-guards',
            issue: 'Authentication-sensitive code needs a stricter guard',
            severity: 'Critical',
            explanation: 'Security-related logic should use the team JWT guard pattern instead of ad hoc token handling.',
            suggested_fix: 'Move token verification into shared JWT middleware or a guard and reject missing or invalid tokens before business logic runs.',
            memory_reason: 'JWT guard usage is a high-confidence security preference.',
        });
    }

    if (/(supabase|prisma|db|pool|connection)\.(from|query|select|insert|update|delete)/.test(normalized) || normalized.includes('.from(') || normalized.includes('select(')) {
        suggestions.push({
            id: crypto.randomUUID(),
            rule_id: 'rule-repository-pattern',
            issue: 'Persistence logic is leaking outside the repository layer',
            severity: 'Medium',
            explanation: 'The team architecture memory prefers keeping query details in repositories so services stay focused on behavior.',
            suggested_fix: 'Move direct database calls into a repository function and call that from the service or controller.',
            memory_reason: 'Repository Pattern is one of the current architecture decisions.',
        });
    }

    if (suggestions.length === 0) {
        suggestions.push({
            id: crypto.randomUUID(),
            rule_id: memories.memories?.[0]?.id || 'rule-jest-tests',
            issue: 'Add a focused regression test for this behavior',
            severity: 'Medium',
            explanation: 'The diff does not expose an obvious correctness issue, but the changed behavior should be protected by a small Jest test.',
            suggested_fix: 'Add a Jest test that covers the main success path and one failure path for this change.',
            memory_reason: 'The team has an active testing standard with repeated acceptance.',
        });
    }

    return suggestions;
}

async function reviewCode({ repository = 'TrioVision', diff = '', memories }) {
    const prompt = [
        'You are a senior software engineer reviewing a PR.',
        'Use the current diff, team coding standards, architecture decisions, and previously accepted review patterns.',
        'Avoid style-only comments. Focus on correctness, security, performance, and architecture.',
        'Return JSON with a suggestions array. Each suggestion needs issue, severity, explanation, suggested_fix, rule_id, and memory_reason.',
    ].join(' ');

    let suggestions;

    try {
        const aiResult = await askGroq([
            { role: 'system', content: prompt },
            {
                role: 'user',
                content: JSON.stringify({
                    repository,
                    diff,
                    memories,
                }),
            },
        ]);
        suggestions = aiResult?.suggestions;
    } catch (error) {
        suggestions = null;
    }

    const swarmSuggestions = await runReviewSwarm({ repository, diff, memories });
    const finalSuggestions = swarmSuggestions.length > 0
        ? swarmSuggestions
        : Array.isArray(suggestions) && suggestions.length > 0
        ? suggestions.map((item) => ({ id: crypto.randomUUID(), ...item }))
        : buildFallbackSuggestions(diff, memories);

    return {
        id: crypto.randomUUID(),
        repository,
        diff,
        suggestions: finalSuggestions,
        memory_context: memories.memories || [],
        review_mode: swarmSuggestions.length > 0 ? 'multi_agent_swarm' : 'fallback_review',
        hindsight_status: {
            connected: getHindsightStatus().connected,
            provider: memories.provider || 'unknown',
            is_fallback: memories.is_fallback !== false,
            memories_used: memories.memories?.length || 0,
            last_error: getHindsightStatus().error,
        },
        created_at: nowIso(),
    };
}

module.exports = {
    reviewCode,
};
