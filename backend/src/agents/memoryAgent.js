const { retrieveMemories } = require('../services/hindsight');

async function findRelevantMemories(input) {
    return retrieveMemories(input);
}

module.exports = {
    findRelevantMemories,
};
