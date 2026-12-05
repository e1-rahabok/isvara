import { Panel, Kicker, P, Rule, Box, Arrow, Flow, INK, SEV } from '../shared';

export default function IncidentDetail() {
  return (
    <Panel>
      <Kicker color={SEV.red}>1st occurrence · nothing in place to catch it</Kicker>
      <Flow style={{ marginTop: 18 }}>
        <Box tone="alert">Issue!</Box>
        <Arrow color="rgba(var(--at-red-rgb, 255,111,100),.8)">— time elapses —▶</Arrow>
        <Box>Troubleshoot + RCA</Box>
        <Arrow />
        <Box tone="accent">Alert Set</Box>
      </Flow>
      <Rule />
      <Kicker color={INK.accent}>2nd occurrence · the alert already exists</Kicker>
      <Flow style={{ marginTop: 18 }}>
        <Box tone="accent">Alert Triggered</Box>
        <Arrow color="rgba(var(--at-accent-rgb, 53,227,161),.8)">— fast —▶</Arrow>
        <Box>Same problem · minutes</Box>
        <Box>Similar problem · the hour</Box>
      </Flow>
      <P style={{ marginTop: 22 }}>
        The whole cost of the first incident is the price of not yet having an alert. That RCA&apos;s
        one required output is an alert — so the next occurrence never pays it again.
      </P>
    </Panel>
  );
}
