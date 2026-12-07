// The talk's speaker notes, kept as the short "From the talk" list inside each open box (R-TOOL-010).
// They were reachable only in presentation mode, which the page no longer has. Text is unchanged.

import type { NodeId } from './story';

export const TALK_NOTES: Record<NodeId, { title: string; note: string }[]> = {
  'premise': [
    { title: "Advanced Troubleshooting", note: "Open cold. The audience came for a troubleshooting talk — tell them the goal is to need less of it. Pause after the headline." },
    { title: "The premise", note: "If a slowness was avoidable, troubleshooting it later is a symptom. Then clear the two obvious objections: security is forensics, capacity shortfall is prevented by policy." },
    { title: "The whole argument", note: "Pull all the way out. Four regions, one loop that returns to where it started. Tell them you will walk it left to right and end back here." },
    { title: "The closed loop", note: "Back to the whole map. Each pass around the loop moves work out of the reactive track. Close on the premise: good troubleshooting means you rarely have to troubleshoot." },
  ],
  'incident': [
    { title: "Incident", note: "The incident is the unit of cost in this talk. Only the first one is forgiven — by customers and by leadership." },
    { title: "First and second occurrence", note: "The root cause analysis (RCA) has exactly one required output: an alert. Say it twice. The whole cost of the first incident is the price of not having had one yet." },
  ],
  'availability': [
    { title: "Availability", note: "Out through the whole map, then down into the other half of the problem space. Input is a log message. Up or down — black and white, even when it flips." },
    { title: "Three maturity levels", note: "Point at the length of the rails. The words matter less. Six steps, then four, then two. In the ideal row there is no Issue box at all." },
    { title: "Availability", note: "Surface again before branching. The three rungs are behind you; what follows hangs off this card." },
  ],
  'codifying-incident': [
    { title: "Codifying an incident", note: "How the lesson actually gets closed out. A recommendation on file is not an implementation." },
    { title: "Alert and health check", note: "If it happened on VM 007, nobody analysed your other thousand VMs. And watch for alert storms — review the whole set top-down every time you add one." },
  ],
  'performance-troubleshooting': [
    { title: "The whole argument", note: "Availability is closed out. Show where you are before opening the half of the talk that carries the weight." },
    { title: "Performance", note: "The second problem type, and the one actually within your control. The input is a metric and never a log." },
    { title: "Three maturity levels", note: "Same three rungs, deliberately parallel to availability. The manual row has no RCA at the end of it — that is the whole failure." },
  ],
  'performance': [
    { title: "The five checks", note: "The structural claim of the talk. When slowness happens, the list of things to check is finite." },
    { title: "One check, then four", note: "Monitoring covers exactly one of the five. Observable does not mean debuggable — you cannot step through a private cloud like code." },
    { title: "The five checks", note: "This card is the hub for everything that follows. Come back to it each time so the branch you take next is obvious." },
    { title: "The five checks", note: "One check down. Return to the hub before taking the next one." },
    { title: "The five checks", note: "That is consumption walked all the way to the bottom. Back to the hub for the check that is left." },
    { title: "All of that was one branch", note: "Pull back over the performance region. Everything they just saw hangs off two of the five checks. That is the scale of the thing." },
  ],
  'performance-metrics': [
    { title: "Contention — Performance (%)", note: "This is the artefact people photograph. How deep is the single worst VM; how broad is the 90th percentile. Different fixes." },
  ],
  'capacity': [
    { title: "Consumption", note: "Check two. Consumption is the why behind contention." },
    { title: "Consumption — four shapes", note: "The one that surprises people is concurrent peak: security scans across hundreds of guests at the same hour." },
    { title: "Consumption", note: "Consumption has a chain of its own hanging off it. Surface here, then walk it to the bottom before returning to the five checks." },
  ],
  'configuration': [
    { title: "Configuration", note: "Check three, and the one nobody budgets for." },
    { title: "Configuration — three kinds", note: "Land the last one: complexity may never cost latency, it quietly costs money. Track it even when nothing is slow." },
  ],
  'capacity-management': [
    { title: "Capacity management", note: "Maximise consumption, minimise contention, stay under the SLA." },
    { title: "Two dimensions", note: "Counter-intuitive ideal: low capacity remaining with high time remaining. Well used, no risk of running out." },
    { title: "Capacity management", note: "Surface again. The decision that follows is the one these two dimensions feed." },
  ],
  'stop-provisioning': [
    { title: "Stop provisioning", note: "The decision the whole chain has been building to. Is this cluster full?" },
    { title: "The rule, and the 36th minute", note: "Dwell on 36, the 36th-worst minute. The average hides it. Then let the room play the machine below before revealing its answer." },
    { title: "Stop provisioning", note: "That rule consults one more number when both dimensions are orange. Surface before going after it." },
  ],
  'risk-metrics': [
    { title: "Risk (%)", note: "Reality versus risk. Actual versus potential." },
    { title: "Red thresholds", note: "Read early enough and you never troubleshoot at all. The last row is the least obvious number in the set." },
    { title: "Risk (%)", note: "One row in that table earns a card of its own. Surface, then go to it." },
  ],
  'cluster-imbalance': [
    { title: "Cluster imbalance", note: "That last row gets its own card: high hosts against low hosts, collapsed to one score." },
    { title: "High, low, and everything between", note: "Deliberately asymmetric bars. 90 not 100, because a host pegged for 300 seconds is already too late. Everything between counts for neither, on purpose." },
  ],
  'advanced-ops': [
    { title: "The whole argument", note: "Diagnosis is done. One region left, and it is the one that makes the rest rarer." },
    { title: "Advanced operations", note: "Everything so far was diagnosis. This is the model that makes diagnosis rarer." },
    { title: "Reactive and proactive", note: "Both tracks land on the same finite set of remediations. Reactive shrinks only if you keep codifying." },
  ],
  'alerts': [
    { title: "Alerts", note: "The backstop at the end of the line." },
    { title: "Alerts, first to last", note: "Land this hard. If your operations day starts with the alert queue, the order is inverted." },
  ],
};
