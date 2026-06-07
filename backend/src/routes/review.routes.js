const router = require('express').Router();
const { findRelevantMemories } = require('../agents/memoryAgent');
const { reviewCode } = require('../agents/reviewAgent');
const { learnFromFeedback } = require('../agents/feedbackAgent');
const { addReview, state } = require('../services/store');

router.post('/', async (req, res) => {
    try {
        const { repository, diff } = req.body;

        if (!diff || !diff.trim()) {
            return res.status(400).json({
                success: false,
                message: 'PR diff or code snippet is required.',
            });
        }

        const memories = await findRelevantMemories({ repository, diff });
        const review = await reviewCode({ repository, diff, memories });
        addReview(review);

        return res.status(201).json({
            success: true,
            review,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
});

router.get('/', (req, res) => {
    res.json({
        success: true,
        reviews: state.reviews,
    });
});

router.post('/:reviewId/feedback', async (req, res) => {
    try {
        const review = state.reviews.find((item) => item.id === req.params.reviewId);
        const suggestion = review?.suggestions.find((item) => item.id === req.body.suggestion_id);

        if (!review || !suggestion) {
            return res.status(404).json({
                success: false,
                message: 'Review suggestion not found.',
            });
        }

        const result = await learnFromFeedback({
            review_id: review.id,
            suggestion,
            action: req.body.action,
            note: req.body.note,
        });

        return res.json({
            success: true,
            ...result,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
});

module.exports = router;
