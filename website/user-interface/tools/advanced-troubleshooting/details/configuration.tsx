import { Panel, P, B, INK } from '../shared';

export default function ConfigurationDetail() {
  return (
    <Panel style={{ padding: '32px 36px' }}>
      <P>
        <B>Incorrect</B> — violates best practice or your own standard. Security controls especially
        can cost performance.
      </P>
      <P style={{ marginTop: 16 }}>
        <B>Outdated</B> — check the whole system before updating one part, and never assume a fix was
        back-ported.
      </P>
      <P style={{ marginTop: 16 }}>
        <B>Complex</B> — may never cost latency. It quietly costs money instead.
      </P>
      <P size={26} color={INK.accent} style={{ marginTop: 22, paddingTop: 20, borderTop: `1px solid ${INK.hair}` }}>
        Track suboptimal configuration even when nothing is slow today.
      </P>
    </Panel>
  );
}
