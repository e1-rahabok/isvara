import { checkBotId } from 'botid/server';
import { guardQuestion as guard } from './protection.mjs';

// The route's guard with Vercel BotID as the bot check (DEPENDENCY-4): BotID reads the request's own headers, so it needs no
// secret of ours. A request that BotID calls a bot, or that carries a filled hidden field, is refused with 403 before any model.
// BOTID_DEVELOPMENT=1 makes BotID's own development mode answer "a person", for the page tests that run a built site outside
// Vercel; on Vercel (the variable VERCEL is set) it is ignored, so no deployment can switch the check off.
const development = process.env.BOTID_DEVELOPMENT === '1' && !process.env.VERCEL;
const verify = async () => !(await checkBotId(development ? { developmentOptions: { isDevelopment: true, bypass: 'HUMAN' } } : undefined)).isBot;

export const guardQuestion = (req: Request, q: Parameters<typeof guard>[1]) => guard(req, q, { verify });
