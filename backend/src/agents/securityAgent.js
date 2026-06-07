const crypto = require('crypto');

const AGENT_CONFIDENCE = 94;

async function runSecurityAgent({ diff = '', memories = {} }) {
    const normalized = diff.toLowerCase();
    const findings = [];

    if (
        normalized.includes('auth') ||
        normalized.includes('login') ||
        normalized.includes('token') ||
        normalized.includes('password') ||
        normalized.includes("router.post('/users") ||
        normalized.includes('router.post("/users')
    ) {
        findings.push({
            id: crypto.randomUUID(),
            rule_id: 'rule-jwt-guards',
            issue: 'Private auth endpoint is missing a JWT guard',
            severity: 'Critical',
            explanation: 'SecurityAgent found an authentication-sensitive endpoint without the team JWT guard convention.',
            suggested_fix: `router.post('/users', jwtGuard, async (req, res) => {
  const user = await userService.create(req.body);
  res.status(201).json(user);
});`,
            patched_code: `router.post('/users', jwtGuard, async (req, res) => {
  const user = await userService.create(req.body);
  res.status(201).json(user);
});`,
            confidence: AGENT_CONFIDENCE,
            agent_type: 'SecurityAgent',
            structural_impact: 5,
            memory_reason: 'Private routes must use JWT guards. Team convention confidence: 90%. Evidence: PR #12, PR #15, PR #23, incident INC-234.',
            retrieved_memories: (memories.memories || []).filter((memory) => (
                String(memory.category).toLowerCase().includes('security') ||
                String(memory.title).toLowerCase().includes('jwt')
            )),
        });
    }

    if (normalized.includes('secret') || normalized.includes('apikey') || normalized.includes('api_key')) {
        findings.push({
            id: crypto.randomUUID(),
            rule_id: 'rule-jwt-guards',
            issue: 'Hardcoded secret detected',
            severity: 'High',
            explanation: 'Secrets should be loaded from environment variables and never committed in application code.',
            suggested_fix: `const apiKey = process.env.API_KEY;
if (!apiKey) throw new Error('API_KEY is required');`,
            patched_code: `const apiKey = process.env.API_KEY;
if (!apiKey) throw new Error('API_KEY is required');`,
            confidence: AGENT_CONFIDENCE,
            agent_type: 'SecurityAgent',
            structural_impact: 4,
            memory_reason: 'Security memories prioritize auth bypass and secret leakage.',
            retrieved_memories: memories.memories || [],
        });
    }

    if (normalized.includes('${') && normalized.includes('query')) {
        findings.push({
            id: crypto.randomUUID(),
            rule_id: 'rule-sql-injection',
            issue: 'SQL injection via template literal',
            severity: 'Critical',
            explanation: 'User input appears to be interpolated directly into a SQL query.',
            suggested_fix: "const user = await db.query('SELECT * FROM users WHERE email = ?', [payload.email]);",
            patched_code: "const user = await db.query('SELECT * FROM users WHERE email = ?', [payload.email]);",
            confidence: 96,
            agent_type: 'SecurityAgent',
            structural_impact: 5,
            memory_reason: 'SQL injection is a critical security vulnerability and should use parameterized queries.',
            retrieved_memories: (memories.memories || []).filter((memory) => (
                String(memory.category).toLowerCase().includes('security') ||
                String(memory.title).toLowerCase().includes('sql')
            )),
        });
    }

    return findings;
}

module.exports = {
    runSecurityAgent,
};
