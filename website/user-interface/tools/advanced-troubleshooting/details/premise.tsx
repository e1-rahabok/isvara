import { Panel, Kicker, P, Rule, D, SEV } from '../shared';

export default function PremiseDetail() {
  return (
    <Panel>
      <P size={30}>
        If a slowness was avoidable, troubleshooting it later is a sign your architecture or
        operations already failed upstream.
      </P>
      <Rule />
      <Kicker>Explicitly out of scope</Kicker>
      <div style={{ display: 'flex', gap: 34, marginTop: 20 }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: D, fontSize: 32, fontWeight: 600, color: SEV.red }}>Security</div>
          <P style={{ lineHeight: 1.4, marginTop: 10 }}>
            Forensic work after an attacker is already in — not troubleshooting.
          </P>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: D, fontSize: 32, fontWeight: 600, color: SEV.orange }}>
            Capacity Shortfall
          </div>
          <P style={{ lineHeight: 1.4, marginTop: 10 }}>
            Prevented by policy and automatic closure, so nobody diagnoses it.
          </P>
        </div>
      </div>
    </Panel>
  );
}
