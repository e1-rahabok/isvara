import { Panel, Kicker, P, B, Rule, D, SEV } from '../shared';
import { useWording } from '@/site-logic/wording/WordingProvider';

// The two axis labels are weight 400 in the design, so they override Kicker's 600.
// The quadrant chart is percentage-positioned inside a fixed 320x270 world-pixel plot.

export default function ClusterImbalanceDetail() {
  const wording = useWording();
  return (
    <Panel style={{ padding: '32px 36px', display: 'flex', gap: 34 }}>
      <div style={{ flex: '0 0 auto' }}>
        <Kicker style={{ letterSpacing: '.1em', fontWeight: 400 }}>{wording('tool-advanced-troubleshooting', 'detail-cluster-imbalance-01')}</Kicker>
        <div
          style={{
            position: 'relative',
            width: 320,
            height: 270,
            border: '1px solid rgba(var(--at-line, 255,255,255),.16)',
            background: 'rgba(var(--at-line, 255,255,255),.02)',
            marginTop: 10,
          }}
        >
          <div style={{ position: 'absolute', left: 0, right: 0, top: '50%', height: 1, background: 'rgba(var(--at-line, 255,255,255),.06)' }} />
          <div style={{ position: 'absolute', top: 0, bottom: 0, left: '50%', width: 1, background: 'rgba(var(--at-line, 255,255,255),.06)' }} />
          <div
            style={{
              position: 'absolute',
              right: 0,
              top: 0,
              width: '20%',
              height: '10%',
              background: 'rgba(var(--at-red-rgb, 255,111,100),.3)',
              borderLeft: '1px solid rgba(var(--at-red-rgb, 255,111,100),.6)',
              borderBottom: '1px solid rgba(var(--at-red-rgb, 255,111,100),.6)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: 0,
              bottom: 0,
              width: '40%',
              height: '50%',
              background: 'rgba(var(--at-grey-rgb, 138,154,149),.18)',
              borderRight: '1px solid rgba(var(--at-grey-rgb, 138,154,149),.5)',
              borderTop: '1px solid rgba(var(--at-grey-rgb, 138,154,149),.5)',
            }}
          />
          <div style={{ position: 'absolute', right: 10, top: 36, fontFamily: D, fontSize: 24, fontWeight: 600, color: SEV.red }}>{wording('tool-advanced-troubleshooting', 'detail-cluster-imbalance-02')}</div>
          <div style={{ position: 'absolute', left: 10, bottom: 40, fontFamily: D, fontSize: 24, fontWeight: 600, color: SEV.grey }}>{wording('tool-advanced-troubleshooting', 'detail-cluster-imbalance-03')}</div>
        </div>
        <Kicker style={{ letterSpacing: '.1em', fontWeight: 400, marginTop: 10 }}>{wording('tool-advanced-troubleshooting', 'detail-cluster-imbalance-04')}</Kicker>
      </div>
      <div style={{ flex: 1 }}>
        <P size={26} style={{ lineHeight: 1.4 }}>
          <B color={SEV.red}>{wording('tool-advanced-troubleshooting', 'detail-cluster-imbalance-05')}</B>
          {' '}{wording('tool-advanced-troubleshooting', 'detail-cluster-imbalance-06')}
        </P>
        <P size={26} style={{ lineHeight: 1.4, marginTop: 14 }}>
          <B color={SEV.grey}>{wording('tool-advanced-troubleshooting', 'detail-cluster-imbalance-07')}</B>
          {' '}{wording('tool-advanced-troubleshooting', 'detail-cluster-imbalance-08')}
        </P>
        <P size={26} style={{ lineHeight: 1.4, marginTop: 14 }}>
          {wording('tool-advanced-troubleshooting', 'detail-cluster-imbalance-09')}
        </P>
        <Rule margin="20px 0" />
        <P size={26} style={{ lineHeight: 1.4 }}>
          <span style={{ color: SEV.red }}>{wording('tool-advanced-troubleshooting', 'detail-cluster-imbalance-10')}</span>
          {' '}{wording('tool-advanced-troubleshooting', 'detail-cluster-imbalance-11')}{' '}
          <span style={{ color: SEV.green }}>{wording('tool-advanced-troubleshooting', 'detail-cluster-imbalance-12')}</span>
          {' '}{wording('tool-advanced-troubleshooting', 'detail-cluster-imbalance-13')}{' '}
          <span style={{ color: SEV.grey }}>{wording('tool-advanced-troubleshooting', 'detail-cluster-imbalance-14')}</span>
          {' '}{wording('tool-advanced-troubleshooting', 'detail-cluster-imbalance-15')}
        </P>
      </div>
    </Panel>
  );
}
