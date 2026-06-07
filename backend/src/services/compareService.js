const { retrieveMemories } = require('./hindsight');
const { verifySuggestion } = require('./verificationEngine');

const scenarios = {
    'New developer adds auth endpoint without JWT guard': {
        diff: `router.post('/users', async (req, res) => {
  const user = await userService.create(req.body);
  res.status(201).json(user);
});`,
        generic: {
            issue: 'Consider adding authentication',
            severity: 'Medium',
            explanation: 'This endpoint may need authentication depending on the product requirements.',
            suggested_fix: 'Use good authentication practices before deploying private endpoints.',
            confidence: 54,
        },
        memoryAware: {
            rule_id: 'rule-jwt-guards',
            issue: 'Private routes must use JWT guards',
            severity: 'Critical',
            explanation: 'This matches a team convention: private routes must use JWT guards. Confidence is 90%, established in PR #12, #15, #23. This exact mistake caused incident INC-234.',
            suggested_fix: `router.post('/users', jwtGuard, async (req, res) => {
  const user = await userService.create(req.body);
  res.status(201).json(user);
});`,
            patched_code: `router.post('/users', jwtGuard, async (req, res) => {
  const user = await userService.create(req.body);
  res.status(201).json(user);
});`,
            confidence: 94,
            agent_type: 'SecurityAgent',
        },
        timeline: [
            'Memory found: JWT Guard convention born in PR #12',
            'Memory found: Same omission rejected in PR #15',
            'Memory found: Incident INC-234 linked to missing guard',
            'Synthesized fix: add jwtGuard middleware before handler',
        ],
    },
    'Controller directly queries database instead of using repository': {
        diff: `async function getUser(req, res) {
  const user = await supabase.from('users').select('*').eq('id', req.params.id);
  res.json(user);
}`,
        generic: {
            issue: 'Consider separating concerns',
            severity: 'Low',
            explanation: 'You may want to organize database code in a clean way.',
            suggested_fix: 'Follow good architectural practices.',
            confidence: 49,
        },
        memoryAware: {
            rule_id: 'rule-repository-pattern',
            issue: 'Move database access into the repository layer',
            severity: 'High',
            explanation: 'Repository Pattern ADR is active and referenced in 23 reviews. Team confidence is 84%, with repeated acceptance for moving Supabase queries out of controllers.',
            suggested_fix: `const user = await userRepository.findById(req.params.id);
res.json(user);`,
            patched_code: `async function getUser(req, res) {
  const user = await userRepository.findById(req.params.id);
  res.json(user);
}`,
            confidence: 88,
            agent_type: 'ArchitectureAgent',
        },
        timeline: [
            'Memory found: Repository Pattern ADR',
            'Memory found: Controller query rejected in PR #18',
            'Memory found: Repository migration accepted in PR #21',
            'Synthesized fix: call userRepository.findById',
        ],
    },
    'DTO missing validation decorators': {
        diff: `export class CreateUserDto {
  username:string
  email:string
}`,
        generic: {
            issue: 'Consider validating user input',
            severity: 'Medium',
            explanation: 'Input validation is usually a good practice for API payloads.',
            suggested_fix: 'Add validation if needed.',
            confidence: 58,
        },
        memoryAware: {
            rule_id: 'rule-dto-validation',
            issue: 'DTO fields must use class-validator decorators',
            severity: 'High',
            explanation: 'Team accepted this exact DTO validation rule 15 times and rejected it once. Confidence is 88%, and it prevents invalid onboarding payloads.',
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
            confidence: 91,
            agent_type: 'StyleAgent',
        },
        timeline: [
            'Memory found: DTO validation rule',
            'Memory found: Accepted in auth module',
            'Memory found: Accepted in user onboarding reviews',
            'Synthesized fix: add @IsString and @IsEmail',
        ],
    },
};

async function compareScenario(scenarioName) {
    const scenario = scenarios[scenarioName] || scenarios['DTO missing validation decorators'];
    const memories = await retrieveMemories({
        repository: 'TrioVision API',
        diff: scenario.diff,
    });
    const verified = verifySuggestion(scenario.memoryAware, scenario.diff);
    const scenarioMemory = {
        title: scenario.memoryAware.issue,
        category: scenario.memoryAware.agent_type?.replace('Agent', '') || 'Team Convention',
        source: 'scenario_memory',
        confidence: scenario.memoryAware.confidence,
        relevance: 100,
        description: scenario.memoryAware.explanation,
    };

    return {
        scenario: scenarioName,
        diff: scenario.diff,
        without_memory: {
            ...scenario.generic,
            retrieved_memories: [],
            confidence_level: scenario.generic.confidence,
            historical_evidence: 'No team memory available. Generic LLM cannot cite prior incidents or conventions.',
        },
        with_memory: {
            ...scenario.memoryAware,
            verified: verified.compilation_pass && verified.test_pass && verified.regression_pass,
            verification: verified,
            retrieved_memories: [
                scenarioMemory,
                ...(memories.memories || []).slice(0, 3),
            ],
            confidence_level: scenario.memoryAware.confidence,
            historical_evidence: scenario.memoryAware.explanation,
        },
        memory_timeline: scenario.timeline,
        memory_provider: memories.provider || 'local_fallback',
    };
}

module.exports = {
    compareScenario,
    scenarios,
};
