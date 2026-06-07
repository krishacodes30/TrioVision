const crypto = require('crypto');
const { addFeedback, nowIso, updateRuleConfidence } = require('../services/store');
const { retainMemory } = require('../services/hindsight');

async function learnFromFeedback({ review_id, suggestion, action, note = '' }) {
    const normalizedAction = String(action || '').toLowerCase();
    const rule = updateRuleConfidence(suggestion.rule_id, normalizedAction);
    const shouldCreateRule = normalizedAction === 'modify' && note.trim().length > 20;

    const learning = {
        id: crypto.randomUUID(),
        review_id,
        suggestion_id: suggestion.id,
        rule_id: suggestion.rule_id,
        action: normalizedAction,
        note,
        confidence_change: rule ? rule.confidence : null,
        should_create_rule: shouldCreateRule,
        created_at: nowIso(),
    };

    addFeedback(learning);

    let hindsight_result = null;
    try {
        hindsight_result = await retainMemory(
            [
                `Reviewer action: ${normalizedAction}.`,
                `Suggestion: ${suggestion.issue}.`,
                `Severity: ${suggestion.severity}.`,
                `Reason: ${suggestion.explanation}`,
                `Suggested fix: ${suggestion.suggested_fix}`,
                rule ? `Updated team rule "${rule.title}" confidence to ${rule.confidence}%.` : '',
                note ? `Reviewer note: ${note}` : '',
            ].filter(Boolean).join(' '),
            'HyperReview AI feedback loop memory'
        );
    } catch (error) {
        hindsight_result = {
            stored: false,
            error: error.message,
        };
    }

    return {
        learning,
        updated_rule: rule,
        hindsight_result,
        message: shouldCreateRule
            ? 'Memory updated and modification is strong enough to become a future rule candidate.'
            : 'Memory confidence updated from reviewer feedback.',
    };
}

module.exports = {
    learnFromFeedback,
};
