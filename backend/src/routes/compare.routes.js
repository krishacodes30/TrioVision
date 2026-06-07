const router = require('express').Router();
const { compareScenario, scenarios } = require('../services/compareService');

router.get('/scenarios', (req, res) => {
    res.json({
        success: true,
        scenarios: Object.keys(scenarios),
    });
});

router.post('/', async (req, res) => {
    try {
        const result = await compareScenario(req.body.scenario);
        res.json({
            success: true,
            comparison: result,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message,
        });
    }
});

module.exports = router;
