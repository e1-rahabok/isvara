import { initBotId } from 'botid/client/core';

// Vercel BotID adds its signals to the requests that Ask's checks look at (R-PROTECT-002). The page tests build the site with
// NEXT_PUBLIC_BOTID_OFF=1 because BotID's script cannot load outside Vercel; next.config.mjs refuses that build on Vercel.
if (process.env.NEXT_PUBLIC_BOTID_OFF !== '1') initBotId({ protect: [{ path: '/api/ask', method: 'POST' }] });
