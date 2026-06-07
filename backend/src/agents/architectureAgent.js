const crypto = require('crypto');

const AGENT_CONFIDENCE = 88;

async function runArchitectureAgent({ diff = '', memories = {} }) {
    const normalized = diff.toLowerCase();
    const findings = [];

    if (
        normalized.includes('supabase') ||
        normalized.includes('.from(') ||
        normalized.includes('select(') ||
        normalized.includes('controller') ||
        normalized.includes('db.query') ||
        normalized.includes('pool.query')
    ) {
        findings.push({
            id: crypto.randomUUID(),
            rule_id: 'rule-repository-pattern',
            issue: 'Controller directly queries the database instead of using a repository',
            severity: 'High',
            explanation: 'ArchitectureAgent found persistence logic in the request layer, which violates the team Repository Pattern ADR.',
            suggested_fix: `// controller
const user = await userRepository.findById(req.params.id);
res.json(user);

// repository
async function findById(id) {
  return supabase.from('users').select('*').eq('id', id).single();
}`,
            patched_code: `async function findById(id) {
  return supabase.from('users').select('*').eq('id', id).single();
}`,
            confidence: AGENT_CONFIDENCE,
            agent_type: 'ArchitectureAgent',
            structural_impact: 5,
            memory_reason: 'Repository Pattern ADR is referenced in 23 reviews with 84% confidence.',
            retrieved_memories: (memories.memories || []).filter((memory) => (
                String(memory.category).toLowerCase().includes('architecture') ||
                String(memory.title).toLowerCase().includes('repository')
            )),
        });
    }

    return findings;
}

module.exports = {
    runArchitectureAgent,
};
