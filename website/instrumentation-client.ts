import { initBotId } from 'botid/client/core';

// Vercel BotID adds its signals to the requests that Ask's checks look at (R-PROTECT-002).
initBotId({ protect: [{ path: '/api/chat', method: 'POST' }] });
