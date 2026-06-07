require('dotenv').config();

const express = require('express');
const cors = require('cors');

const reviewRoutes = require('./routes/review.routes');
const memoryRoutes = require('./routes/memory.routes');
const analyticsRoutes = require('./routes/analytics.routes');
const compareRoutes = require('./routes/compare.routes');

const app = express();

app.use(cors());
app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: 'HyperReview AI API Running',
        memory: process.env.HINDSIGHT_API_KEY ? 'hindsight' : 'local_fallback',
    });
});

app.use('/api/reviews', reviewRoutes);
app.use('/api/memory', memoryRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/compare', compareRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`HyperReview AI server running on ${PORT}`);
});
