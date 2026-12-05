import { Panel, P, Rule, Box, Arrow, Flow, Lead, INK, SEV, rgba } from '../shared';

// The three rails use a tighter 12px gap and 22px rules than the panel defaults, and their arrows
// are tinted to the row (red, faint, accent) at 22px rather than the 24px default.
export default function PerformanceTroubleshootingDetail() {
  return (
    <Panel>
      <Flow gap={12}>
        <Lead color={SEV.red}>Manual</Lead>
        <Box tone="alert" size={24}>
          Blame Storming
        </Box>
        <Arrow color={rgba(SEV.red, 0.8)} size={22} />
        <Box size={24}>Ping Pong</Box>
        <Arrow color={rgba(SEV.red, 0.8)} size={22} />
        <Box tone="alert" size={24} color={SEV.red}>
          No RCA
        </Box>
      </Flow>

      <Rule margin="22px 0" color={INK.hairSoft} />

      <Flow gap={12}>
        <Lead color={SEV.amber}>Optimized</Lead>
        <Box tone="alert" size={24}>
          SLA breached
        </Box>
        <Arrow size={22} />
        <Box size={24}>Big Picture</Box>
        <Arrow size={22} />
        <Box size={24}>Joint Analysis</Box>
        <Arrow size={22} />
        <Box size={24}>RCA</Box>
        <Arrow size={22} />
        <Box tone="accent" size={24}>
          Alert Setup
        </Box>
      </Flow>

      <Rule margin="22px 0" color={INK.hairSoft} />

      <Flow gap={12}>
        <Lead color={INK.accent}>Ideal</Lead>
        <Box tone="accent" size={24}>
          KPI crossed
        </Box>
        <Arrow color={rgba(INK.accent, 0.8)} size={22} />
        <Box tone="accent" size={24}>
          Remediation
        </Box>
        <Arrow color={rgba(INK.accent, 0.8)} size={22} />
        <Box tone="accent" size={24}>
          Optimization
        </Box>
      </Flow>

      <P style={{ marginTop: 24 }}>
        Nobody owns the &quot;what&quot; in the manual row, so every team argues from opinion. The
        ideal row fires on a leading KPI, before the SLA breaks — so it isn&apos;t an incident at
        all.
      </P>
    </Panel>
  );
}
