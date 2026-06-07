const router = require('express').Router();
const {
    isHindsightConfigured,
    retrieveMemories,
    seedHindsightMemories,
    summarizeTeamDna,
} = require('../services/hindsight');
const { listRules, state } = require('../services/store');

router.get('/', (req, res) => {
    res.json({
        success: true,
        provider: isHindsightConfigured() ? 'hindsight' : 'local_fallback',
        memories: listRules(),
        architecture_decisions: state.architecture_decisions,
    });
});

router.get('/status', (req, res) => {
    res.json({
        success: true,
        provider: isHindsightConfigured() ? 'hindsight' : 'local_fallback',
        hindsight_configured: isHindsightConfigured(),
        bank_id: process.env.HINDSIGHT_BANK_ID || 'hyperreview-ai',
    });
});

router.post('/search', async (req, res) => {
    try {
        res.json({
            success: true,
            ...(await retrieveMemories(req.body)),
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
});

router.post('/seed', async (req, res) => {
    try {
        res.json({
            success: true,
            ...(await seedHindsightMemories()),
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
});

router.get('/team-dna', (req, res) => {
    res.json({
        success: true,
        team_dna: summarizeTeamDna(),
    });
});

module.exports = router;
