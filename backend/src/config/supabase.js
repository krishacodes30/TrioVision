const { createClient } = require('@supabase/supabase-js');
const WebSocket = require('ws');

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_KEY,
    {
        realtime: {
            transport: WebSocket,
        },
    }
);

console.log('✅ Supabase Connected');

module.exports = supabase;