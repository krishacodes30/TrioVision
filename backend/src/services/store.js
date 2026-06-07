const nowIso = () => new Date().toISOString();

const hindsightStatus = {
    connected: false,
    lastCheck: null,
    bankId: process.env.HINDSIGHT_BANK_ID || 'hyperreview-ai',
    error: null,
    memoriesSynced: 0,
};

const state = {
    repositories: [
        {
            id: 'repo-1',
            name: 'TrioVision API',
            language: 'Node.js',
            created_at: nowIso(),
        },
    ],
    reviews: [],
    feedback: [],
    team_rules: [
        {
            id: 'rule-dto-validation',
            title: 'Always validate DTO fields',
            category: 'Validation',
            description: 'DTO properties should use class-validator decorators before data reaches services.',
            accepted: 15,
            rejected: 1,
            confidence: 88,
            evidence: ['Accepted in auth module', 'Accepted in user onboarding reviews', 'PR #31 fixed invalid signup payloads'],
            origin: 'Auto-discovered from repeated DTO review feedback',
            first_occurrence: 'PR #7',
            last_occurrence: 'PR #31',
            created_by_reviews: ['PR #7', 'PR #14', 'PR #19'],
            accepted_by: ['Alice', 'Ravi', 'Maya'],
            historical_examples: [
                'PR #7: CreateUserDto accepted @IsString validation',
                'PR #19: Signup payload bug prevented by @IsEmail',
                'PR #31: Invalid onboarding payload fixed before merge',
            ],
            matching_code_pattern: 'class .*Dto with string fields and no class-validator decorators',
            acceptance_trend: [62, 70, 78, 86, 94],
            source: 'auto_discovered',
            born_confidence: 50,
            review_references: 16,
            last_fired_days_ago: 1,
            trajectory: [50, 63, 71, 80, 88],
            created_at: nowIso(),
            updated_at: nowIso(),
        },
        {
            id: 'rule-repository-pattern',
            title: 'Keep database access inside repositories',
            category: 'Architecture',
            description: 'Controllers and services should not directly own query details.',
            accepted: 11,
            rejected: 2,
            confidence: 84,
            evidence: ['Billing refactor decision', 'Inventory module review'],
            origin: 'Manual ADR seed promoted by repeated review references',
            first_occurrence: 'ADR-001',
            last_occurrence: 'PR #28',
            created_by_reviews: ['ADR-001', 'PR #18', 'PR #21'],
            accepted_by: ['Ravi', 'Alice'],
            historical_examples: [
                'ADR-001: Team chose Repository Pattern',
                'PR #18: Supabase query moved out of controller',
                'PR #21: Inventory repository extracted',
            ],
            matching_code_pattern: 'controller/service contains supabase.from(...).select(...)',
            acceptance_trend: [55, 63, 73, 81, 85],
            source: 'manual_seed',
            born_confidence: 50,
            review_references: 23,
            last_fired_days_ago: 4,
            trajectory: [50, 59, 68, 77, 84],
            created_at: nowIso(),
            updated_at: nowIso(),
        },
        {
            id: 'rule-jwt-guards',
            title: 'Protect private routes with JWT guards',
            category: 'Security',
            description: 'Private endpoints must verify the JWT before loading user-owned resources.',
            accepted: 9,
            rejected: 1,
            confidence: 90,
            evidence: ['Security review sprint 3', 'PR #12', 'PR #15', 'PR #23', 'INC-234'],
            origin: 'Auto-discovered after repeated auth review feedback and incident INC-234',
            first_occurrence: 'PR #12',
            last_occurrence: 'PR #23',
            created_by_reviews: ['PR #12', 'PR #15', 'PR #23'],
            accepted_by: ['Alice', 'Maya'],
            historical_examples: [
                'PR #12: Missing JWT guard blocked before merge',
                'PR #15: Auth endpoint required shared jwtGuard',
                'INC-234: Missing guard exposed private route',
            ],
            matching_code_pattern: 'auth/private route handler without jwtGuard middleware',
            acceptance_trend: [60, 72, 84, 90, 96],
            source: 'auto_discovered',
            born_confidence: 50,
            review_references: 18,
            last_fired_days_ago: 0,
            trajectory: [50, 66, 74, 83, 90],
            created_at: nowIso(),
            updated_at: nowIso(),
        },
        {
            id: 'rule-jest-tests',
            title: 'Add Jest coverage for service behavior',
            category: 'Testing',
            description: 'Core service logic should include focused Jest tests for success and failure cases.',
            accepted: 8,
            rejected: 3,
            confidence: 76,
            evidence: ['Checkout service review', 'Notification review'],
            origin: 'Auto-discovered from review comments asking for regression tests',
            first_occurrence: 'PR #9',
            last_occurrence: 'PR #24',
            created_by_reviews: ['PR #9', 'PR #17', 'PR #24'],
            accepted_by: ['Maya', 'Ravi'],
            historical_examples: [
                'PR #9: Checkout service failure path test added',
                'PR #17: Notification retry behavior covered',
                'PR #24: Missing Jest test caused delayed bug discovery',
            ],
            matching_code_pattern: 'service behavior changed without matching Jest test',
            acceptance_trend: [48, 54, 61, 69, 73],
            source: 'auto_discovered',
            born_confidence: 50,
            review_references: 12,
            last_fired_days_ago: 18,
            trajectory: [50, 56, 63, 70, 76],
            created_at: nowIso(),
            updated_at: nowIso(),
        },
        {
            id: 'rule-batch-query-loops',
            title: 'Batch database reads outside loops',
            category: 'Performance',
            description: 'Avoid N+1 query patterns by batching IDs and loading related rows in one repository call.',
            accepted: 3,
            rejected: 1,
            confidence: 61,
            evidence: ['Pattern detected in profile module', 'Accepted once in reporting module'],
            origin: 'Emerging rule from repeated performance review pattern',
            first_occurrence: 'PR #27',
            last_occurrence: 'PR #33',
            created_by_reviews: ['PR #27', 'PR #33'],
            accepted_by: ['Ravi'],
            historical_examples: [
                'PR #27: Profile loop loaded rows one by one',
                'PR #33: Reporting module batched user IDs',
            ],
            matching_code_pattern: 'for loop contains await database query',
            acceptance_trend: [35, 42, 54, 61],
            source: 'emerging',
            born_confidence: 45,
            review_references: 4,
            last_fired_days_ago: 2,
            trajectory: [45, 49, 56, 61],
            created_at: nowIso(),
            updated_at: nowIso(),
        },
        {
            id: 'rule-sql-injection',
            title: 'Use parameterized SQL queries',
            category: 'Security',
            description: 'Never interpolate user input into SQL strings. Use parameterized queries for all user-controlled values.',
            accepted: 7,
            rejected: 0,
            confidence: 96,
            evidence: ['PR #16 blocked unsafe SQL interpolation', 'Security review sprint 4', 'OWASP injection prevention'],
            origin: 'Auto-discovered from repeated SQL injection review findings',
            first_occurrence: 'PR #16',
            last_occurrence: 'PR #29',
            created_by_reviews: ['PR #16', 'PR #22', 'PR #29'],
            accepted_by: ['Alice', 'Maya'],
            historical_examples: [
                'PR #16: Template literal SQL query replaced with parameterized query',
                'PR #22: String concatenation in db.query blocked before merge',
                'PR #29: User email lookup moved to prepared statement',
            ],
            matching_code_pattern: 'db.query with template literal or string concatenation containing user input',
            acceptance_trend: [70, 82, 91, 96],
            source: 'auto_discovered',
            born_confidence: 65,
            review_references: 9,
            last_fired_days_ago: 0,
            trajectory: [65, 76, 88, 96],
            created_at: nowIso(),
            updated_at: nowIso(),
        },
    ],
    architecture_decisions: [
        {
            id: 'adr-1',
            title: 'Use Repository Pattern',
            description: 'Keep persistence logic isolated from controllers and business services.',
            review_references: 23,
            compliance_rate: 82,
            created_at: nowIso(),
        },
        {
            id: 'adr-2',
            title: 'JWT Authentication',
            description: 'Use JWT for API authentication and role-aware guards for authorization.',
            review_references: 18,
            compliance_rate: 91,
            created_at: nowIso(),
        },
    ],
    developers: [
        {
            name: 'Alice',
            accepted: 31,
            rejected: 3,
            modified: 8,
            profile: 'Accepts Security suggestions 95% of the time, but asks for nuance on Style comments.',
            security_acceptance: 95,
            style_rejection: 40,
        },
        {
            name: 'Ravi',
            accepted: 22,
            rejected: 5,
            modified: 12,
            profile: 'Often modifies Architecture suggestions to match service boundaries.',
            security_acceptance: 88,
            style_rejection: 22,
        },
        {
            name: 'Maya',
            accepted: 18,
            rejected: 7,
            modified: 5,
            profile: 'Strict on testing suggestions and rejects vague style-only feedback.',
            security_acceptance: 90,
            style_rejection: 51,
        },
    ],
};

function listRules() {
    return [...state.team_rules].sort((a, b) => b.confidence - a.confidence);
}

function findRule(ruleId) {
    return state.team_rules.find((rule) => rule.id === ruleId) || null;
}

function updateHindsightStatus(connected, error = null) {
    hindsightStatus.connected = connected;
    hindsightStatus.lastCheck = nowIso();
    hindsightStatus.bankId = process.env.HINDSIGHT_BANK_ID || 'hyperreview-ai';
    hindsightStatus.error = error;
    hindsightStatus.memoriesSynced = connected ? state.team_rules.length : 0;
}

function getHindsightStatus() {
    return { ...hindsightStatus };
}

function addReview(review) {
    state.reviews.unshift(review);
    return review;
}

function addFeedback(entry) {
    state.feedback.unshift(entry);
    return entry;
}

function updateRuleConfidence(ruleId, action) {
    const rule = state.team_rules.find((item) => item.id === ruleId);
    if (!rule) return null;

    if (action === 'accept') {
        rule.accepted += 1;
        rule.confidence = Math.min(99, rule.confidence + 3);
    }

    if (action === 'reject') {
        rule.rejected += 1;
        rule.confidence = Math.max(10, rule.confidence - 5);
    }

    if (action === 'modify') {
        rule.accepted += 1;
        rule.confidence = Math.min(99, rule.confidence + 1);
    }

    rule.updated_at = nowIso();
    rule.last_fired_days_ago = 0;
    rule.review_references = (rule.review_references || 0) + 1;
    rule.trajectory = [...(rule.trajectory || [rule.born_confidence || 50]), rule.confidence].slice(-8);
    return rule;
}

function getTeamIntelligence() {
    const rules = listRules();
    const accepted = state.feedback.filter((item) => item.action === 'accept').length;
    const rejected = state.feedback.filter((item) => item.action === 'reject').length;
    const modified = state.feedback.filter((item) => item.action === 'modify').length;
    const feedbackTotal = accepted + rejected + modified;
    const historicalAccepted = rules.reduce((sum, rule) => sum + rule.accepted, 0);
    const historicalRejected = rules.reduce((sum, rule) => sum + rule.rejected, 0);
    const acceptanceRate = feedbackTotal
        ? Math.round(((accepted + modified) / feedbackTotal) * 100)
        : Math.round((historicalAccepted / (historicalAccepted + historicalRejected)) * 100);
    const ruleCoverage = Math.min(100, rules.length * 18);
    const reviewDebt = Math.max(0, 100 - state.reviews.length * 8);
    const conventionStability = Math.round(rules.reduce((sum, rule) => sum + rule.confidence, 0) / rules.length);
    const healthScore = Math.round(
        acceptanceRate * 0.4 +
        ruleCoverage * 0.3 +
        reviewDebt * 0.2 +
        conventionStability * 0.1
    );

    return {
        engineering_insights: {
            security_risk: {
                score: 100 - (rules.find((rule) => rule.category === 'Security')?.confidence || 50),
                explanation: 'Lower is better. Driven by JWT guard confidence and recent auth findings.',
            },
            architecture_drift: {
                score: 100 - (state.architecture_decisions[0]?.compliance_rate || 70),
                explanation: 'Measures how often PRs drift from ADRs like Repository Pattern.',
            },
            testing_debt: {
                score: 100 - (rules.find((rule) => rule.category === 'Testing')?.confidence || 50),
                explanation: 'Higher debt means review history often finds missing tests.',
            },
            convention_compliance: {
                score: conventionStability,
                explanation: 'Average confidence across accepted team conventions.',
            },
            acceptance_rate: acceptanceRate,
            memory_coverage: ruleCoverage,
        },
        convention_timeline: rules.map((rule, index) => ({
            id: rule.id,
            rule: rule.title,
            category: rule.category,
            source: rule.source || 'auto_discovered',
            origin: rule.origin,
            first_occurrence: rule.first_occurrence,
            last_occurrence: rule.last_occurrence,
            acceptance_trend: rule.acceptance_trend || [],
            evidence: rule.evidence,
            created_by_reviews: rule.created_by_reviews || [],
            accepted_by: rule.accepted_by || [],
            born_at_review: index + 1,
            born_confidence: rule.born_confidence || 50,
            current_confidence: rule.confidence,
            trajectory: rule.trajectory || [rule.born_confidence || 50, rule.confidence],
            story: `${rule.title}: born at ${rule.born_confidence || 50}% -> grew to ${rule.confidence}% over ${rule.review_references || rule.accepted} reviews`,
        })),
        active_rules: rules.filter((rule) => (rule.last_fired_days_ago || 0) <= 7),
        dormant_rules: rules.filter((rule) => (rule.last_fired_days_ago || 0) >= 30),
        emerging_rules: rules.filter((rule) => rule.source === 'emerging' || rule.confidence < 70),
        architecture_impact: state.architecture_decisions.map((adr) => ({
            title: adr.title,
            description: adr.description,
            review_references: adr.review_references || 0,
            compliance_rate: adr.compliance_rate || 0,
        })),
        developer_interactions: state.developers,
        learning_timeline: rules.flatMap((rule) => (rule.trajectory || []).map((confidence, index) => ({
            rule: rule.title,
            step: index + 1,
            confidence,
            learned_signal: (rule.historical_examples || [])[index] || `Confidence updated to ${confidence}%`,
        }))),
    };
}

module.exports = {
    state,
    nowIso,
    listRules,
    findRule,
    updateHindsightStatus,
    getHindsightStatus,
    addReview,
    addFeedback,
    updateRuleConfidence,
    getTeamIntelligence,
};
