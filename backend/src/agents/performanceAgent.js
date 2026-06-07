const crypto = require('crypto');

const AGENT_CONFIDENCE = 81;

async function runPerformanceAgent({ diff = '', memories = {} }) {
    const normalized = diff.toLowerCase();
    const findings = [];

    if (normalized.includes('for (') && (normalized.includes('await') || normalized.includes('.select('))) {
        findings.push({
            id: crypto.randomUUID(),
            rule_id: 'rule-jest-tests',
            issue: 'Potential N+1 query pattern in loop',
            severity: 'Medium',
            explanation: 'PerformanceAgent found database work inside a loop, which can scale linearly with network round trips.',
            suggested_fix: `const ids = users.map((user) => user.id);
const profiles = await profileRepository.findManyByUserIds(ids);`,
            patched_code: `const ids = users.map((user) => user.id);
const profiles = await profileRepository.findManyByUserIds(ids);`,
            confidence: AGENT_CONFIDENCE,
            agent_type: 'PerformanceAgent',
            structural_impact: 3,
            memory_reason: 'Past reviews accepted batching suggestions for query loops.',
            retrieved_memories: memories.memories || [],
        });
    }

    return findings;
}

module.exports = {
    runPerformanceAgent,
};
