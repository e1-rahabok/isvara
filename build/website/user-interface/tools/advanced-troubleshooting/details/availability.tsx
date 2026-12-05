import { Panel, P, Rule, Box, Arrow, Flow, Lead, INK, SEV } from '../shared';

export default function AvailabilityDetail() {
  return (
    <Panel>
      <Flow gap={12}>
        <Lead color={SEV.red}>Manual</Lead>
        <Box tone="alert" size={24}>
          Issue!
        </Box>
        <Arrow size={22} />
        <Box size={24}>Analysis</Box>
        <Arrow size={22} color="rgba(var(--at-red-rgb, 255,111,100),.8)" />
        <Box size={24}>Upload Logs</Box>
        <Arrow size={22} color="rgba(var(--at-red-rgb, 255,111,100),.8)">
          ┄▶
        </Arrow>
        <Box size={24}>Waiting</Box>
        <Arrow size={22} color="rgba(var(--at-red-rgb, 255,111,100),.8)" />
        <Box size={24}>Check the rest</Box>
      </Flow>
      <Rule margin="22px 0" color={INK.hairSoft} />
      <Flow gap={12}>
        <Lead color={SEV.amber}>Optimized</Lead>
        <Box tone="alert" size={24}>
          Issue!
        </Box>
        <Arrow size={22} />
        <Box size={24}>Joint Analysis</Box>
        <Arrow size={22} />
        <Box size={24}>RCA Report</Box>
        <Arrow size={22} />
        <Box tone="accent" size={24}>
          Alert Setup
        </Box>
      </Flow>
      <Rule margin="22px 0" color={INK.hairSoft} />
      <Flow gap={12}>
        <Lead color={INK.accent}>Ideal</Lead>
        <Box tone="accent" size={24}>
          Call Home
        </Box>
        <Arrow size={22} color="rgba(var(--at-accent-rgb, 53,227,161),.8)" />
        <Box tone="accent" size={24}>
          Preventive Action
        </Box>
      </Flow>
      <P style={{ marginTop: 24 }}>
        There is no &quot;Issue!&quot; box in the ideal row at all. Every arrow you delete from the
        manual row is time your customers stop feeling.
      </P>
    </Panel>
  );
}
