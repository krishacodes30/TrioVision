const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const MODEL = process.env.GROQ_MODEL || 'qwen/qwen3-32b';

async function askGroq(messages) {
    if (!process.env.GROQ_API_KEY) {
        return null;
    }

    const response = await fetch(GROQ_URL, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            model: MODEL,
            messages,
            temperature: 0.2,
            response_format: { type: 'json_object' },
        }),
    });

    if (!response.ok) {
        const message = await response.text();
        throw new Error(`Groq request failed: ${message}`);
    }

    const payload = await response.json();
    const content = payload.choices?.[0]?.message?.content;
    return content ? JSON.parse(content) : null;
}

module.exports = {
    askGroq,
};
