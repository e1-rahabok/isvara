import { checkBotId } from 'botid/server';
import { guardQuestion as guard } from './protection.mjs';

// The route's guard with Vercel BotID as the bot check (DEPENDENCY-4): BotID reads the request's own headers, so it needs no
// secret of ours. A request that BotID calls a bot, or that carries a filled hidden field, is refused with 403 before any model.
const verify = async () => !(await checkBotId()).isBot;

export const guardQuestion = (req: Request, q: Parameters<typeof guard>[1]) => guard(req, q, { verify });
