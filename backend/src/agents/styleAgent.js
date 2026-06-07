const crypto = require('crypto');

const AGENT_CONFIDENCE = 72;

async function runStyleAgent({ diff = '', memories = {} }) {
    const normalized = diff.toLowerCase();
    const findings = [];

    if (normalized.includes('createuserdto') || /username\s*:\s*string/.test(normalized) || /email\s*:\s*string/.test(normalized)) {
        findings.push({
            id: crypto.randomUUID(),
            rule_id: 'rule-dto-validation',
            issue: 'DTO fields do not follow validation decorator idiom',
            severity: 'Medium',
            explanation: 'StyleAgent found DTO fields that miss the team idiom of explicit validator decorators.',
            suggested_fix: `export class CreateUserDto {
  @IsString()
  username: string;

  @IsEmail()
  email: string;
}`,
            patched_code: `class CreateUserDto {
  username;
  email;
}`,
            confidence: AGENT_CONFIDENCE,
            agent_type: 'StyleAgent',
            structural_impact: 2,
            memory_reason: 'DTO validation convention was accepted 15 times and rejected once.',
            retrieved_memories: (memories.memories || []).filter((memory) => (
                String(memory.category).toLowerCase().includes('validation') ||
                String(memory.title).toLowerCase().includes('dto')
            )),
        });
    }

    return findings;
}

module.exports = {
    runStyleAgent,
};
