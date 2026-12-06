// The words of the tools page's cards, read from wording/tools.md (R-WORDING-001). The names of the tools are in user-interface/frame/model.ts.
// Each read names its entry as plain text, so the wording check finds it. The page (client) and its metadata (server) both read through here.
import type { Wording } from '@/site-logic/wording/WordingProvider';

/** Each tool's line on its card and what it gives, by the tool's slug. */
export function toolCardWords(wording: Wording): Record<string, { line: string; gets: string }> {
  return {
    'super-metric': { line: wording('tools', 'card-super-metric'), gets: wording('tools', 'output-super-metric') },
    'dashboard-blueprint': { line: wording('tools', 'card-dashboard-blueprint'), gets: wording('tools', 'output-dashboard-blueprint') },
    'capacity-planner': { line: wording('tools', 'card-capacity-planner'), gets: wording('tools', 'output-capacity-planner') },
    'tco-calculator': { line: wording('tools', 'card-tco-calculator'), gets: wording('tools', 'output-tco-calculator') },
    'failover-capacity': { line: wording('tools', 'card-failover-capacity'), gets: wording('tools', 'output-failover-capacity') },
    'advanced-troubleshooting': { line: wording('tools', 'card-advanced-troubleshooting'), gets: wording('tools', 'output-advanced-troubleshooting') },
  };
}

/** Each step's name and line, in the order of TOOL_GROUPS. */
export function toolStepWords(wording: Wording): { name: string; short: string }[] {
  return [
    { name: wording('tools', 'step-metrics-name'), short: wording('tools', 'step-metrics-line') },
    { name: wording('tools', 'step-capacity-name'), short: wording('tools', 'step-capacity-line') },
    { name: wording('tools', 'step-troubleshooting-name'), short: wording('tools', 'step-troubleshooting-line') },
  ];
}

/** The count of tools as a word, for the title and the description. */
export const COUNT_WORDS: Record<number, string> = { 3: 'Three', 4: 'Four', 5: 'Five', 6: 'Six', 7: 'Seven', 8: 'Eight', 9: 'Nine', 10: 'Ten' };
