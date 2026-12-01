import { Panel, P, INK } from '../shared';

// This panel is alert-toned: it replaces Panel's hairline border and well background.

export default function AlertsDetail() {
  return (
    <Panel
      style={{
        border: '1px solid rgba(var(--at-red-rgb, 255,111,100),.28)',
        background: 'rgba(var(--at-red-rgb, 255,111,100),.07)',
        padding: '32px 36px',
      }}
    >
      <P size={34} color={INK.text} style={{ lineHeight: 1.3 }}>
        An alert firing means every scheduled check above it already missed the problem.
      </P>
      <P style={{ marginTop: 18 }}>
        A negative guard rail — the last thing in your day that should ever be new information. Week to year, L2 does the deep
        analysis and long-term planning across capacity, performance and configuration: the same three checks, on a much longer
        horizon.
      </P>
    </Panel>
  );
}
