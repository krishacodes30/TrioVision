const { runArchitectureAgent } = require('./architectureAgent');
const { runPerformanceAgent } = require('./performanceAgent');
const { runSecurityAgent } = require('./securityAgent');
const { runStyleAgent } = require('./styleAgent');
const { verifySuggestions } = require('../services/verificationEngine');
const { findRule, getHindsightStatus } = require('../services/store');

const severityWeight = {
    Critical: 5,
    High: 4,
    Medium: 3,
    Low: 2,
};

function findingKey(finding) {
    return `${finding.rule_id}:${finding.issue.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 36)}`;
}

function dedupeFindings(findings) {
    const byKey = new Map();

    for (const finding of findings) {
        const key = findingKey(finding);
        const current = byKey.get(key);
        if (!current || finding.confidence > current.confidence) {
            byKey.set(key, finding);
        }
    }

    return [...byKey.values()];
}

function rankFinding(finding) {
    return (severityWeight[finding.severity] || 1) *
        (finding.confidence || 50) *
        (finding.structural_impact || 1);
}

function buildExplainability(finding, memories) {
    const matchedMemory = (memories.memories || []).find((memory) => memory.id === finding.rule_id) ||
        finding.retrieved_memories?.[0] ||
        findRule(finding.rule_id) ||
        null;
    const influencedMemories = [
        ...(finding.retrieved_memories || []),
        ...((memories.memories || []).filter((memory) => memory.id !== matchedMemory?.id).slice(0, 3)),
    ].slice(0, 4);

    return {
        memory_used: Boolean(matchedMemory || influencedMemories.length),
        generic_reasoning_only: !(matchedMemory || influencedMemories.length),
        matched_memory_id: matchedMemory?.id || finding.rule_id || null,
        memory_source: matchedMemory?.source === 'hindsight' || matchedMemory?.vector_embedding
            ? 'hindsight_vector_search'
            : matchedMemory ? 'local_keyword_match' : 'none',
        why_suggestion_generated: matchedMemory
            ? `The suggestion was generated because ${matchedMemory.why_matched || matchedMemory.description || matchedMemory.title}`
            : 'Generated from generic LLM reasoning only.',
        retrieved_memory_ranking: influencedMemories.map((memory, index) => ({
            rank: index + 1,
            id: memory.id,
            title: memory.title,
            semantic_similarity: memory.semantic_similarity || memory.relevance || memory.confidence || 0,
            why_matched: memory.why_matched || memory.description || 'Relevant prior memory',
        })),
        reasoning_chain: matchedMemory
            ? [
                `1. Current diff matched memory ${matchedMemory.id}.`,
                `2. Memory confidence ${matchedMemory.confidence}% with ${matchedMemory.accepted || 0} accepts and ${matchedMemory.rejected || 0} rejects.`,
                `3. Historical evidence: ${(matchedMemory.historical_examples || matchedMemory.evidence || []).slice(0, 2).join('; ') || matchedMemory.description || 'Prior team review memory'}.`,
                `4. ${finding.agent_type} converted that memory into a concrete fix.`,
                '5. Verification engine checked syntax, simulated test pass, and regression risk before showing it.',
            ]
            : ['Generated from generic LLM reasoning only.'],
        influenced_memories: influencedMemories,
        hindsight_status: getHindsightStatus(),
    };
}

function attachMemoryProof(finding, memories) {
    const matchedMemory = (memories.memories || []).find((memory) => memory.id === finding.rule_id) ||
        finding.retrieved_memories?.[0] ||
        findRule(finding.rule_id) ||
        null;

    if (!matchedMemory) {
        return {
            ...finding,
            matched_memory_id: null,
            memory_confidence: 0,
            acceptance_count: 0,
            rejection_count: 0,
            historical_examples: [],
            memory_match_reason: 'Generated from generic LLM reasoning only.',
            memory_influenced: false,
        };
    }

    return {
        ...finding,
        matched_memory_id: matchedMemory.id,
        memory_confidence: matchedMemory.confidence || finding.confidence || 0,
        acceptance_count: matchedMemory.accepted || 0,
        rejection_count: matchedMemory.rejected || 0,
        historical_examples: matchedMemory.historical_examples || matchedMemory.evidence || [],
        memory_match_reason: matchedMemory.why_matched || finding.memory_reason || matchedMemory.description,
        memory_influenced: true,
        memory_source: matchedMemory.source === 'hindsight' || matchedMemory.vector_embedding ? 'hindsight_cloud' : 'local_store',
        vector_matched: matchedMemory.source === 'hindsight' || matchedMemory.vector_embedding === true,
    };
}

async function runReviewSwarm({ repository = 'TrioVision', diff = '', memories = {} }) {
    const agentResults = await Promise.all([
        runSecurityAgent({ repository, diff, memories }),
        runArchitectureAgent({ repository, diff, memories }),
        runPerformanceAgent({ repository, diff, memories }),
        runStyleAgent({ repository, diff, memories }),
    ]);

    const rawFindings = agentResults.flat();
    const deduped = dedupeFindings(rawFindings);
    const verified = verifySuggestions(deduped, diff);

    return verified
        .sort((a, b) => rankFinding(b) - rankFinding(a))
        .slice(0, 5)
        .map((finding) => {
            const withProof = attachMemoryProof(finding, memories);
            return {
            ...withProof,
            attribution: `Found by ${finding.agent_type} (confidence: ${finding.confidence}%)`,
            explainability: buildExplainability(withProof, memories),
            hindsight_connected: getHindsightStatus().connected,
        };
        });
}

module.exports = {
    runReviewSwarm,
};
