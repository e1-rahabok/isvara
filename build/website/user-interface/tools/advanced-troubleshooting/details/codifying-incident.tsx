import { Panel, P, Rule, Box, Arrow, Flow, D, SEV } from '../shared';

export default function CodifyingIncidentDetail() {
  return (
    <Panel>
      <Flow>
        <Box tone="alert">Incident!</Box>
        <Arrow />
        <Box>Vendor Recommendation</Box>
        <Arrow />
        <Box tone="accent">Holistic Review</Box>
      </Flow>

      <P style={{ marginTop: 22 }}>
        The vendor scopes their fix to the object that broke. If it happened on VM 007, nobody
        analysed your other thousand VMs.
      </P>

      <Rule />

      <div style={{ fontFamily: D, fontSize: 28, fontWeight: 600, color: SEV.red }}>
        Watch for alert storms
      </div>

      <P style={{ marginTop: 10 }}>
        Review the whole alert set top-down, as one integrated system, whenever you add something
        new — and make sure remediation actions never conflict.
      </P>
    </Panel>
  );
}
