import { Panel, Kicker, P, Rule, D, SEV } from '../shared';
import { useWording } from '@/site-logic/wording/WordingProvider';

export default function PremiseDetail() {
  const wording = useWording();
  return (
    <Panel>
      <P size={30}>
        {wording('tool-advanced-troubleshooting', 'detail-premise-01')}
      </P>
      <Rule />
      <Kicker>{wording('tool-advanced-troubleshooting', 'detail-premise-02')}</Kicker>
      <div style={{ display: 'flex', gap: 34, marginTop: 20 }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: D, fontSize: 32, fontWeight: 600, color: SEV.red }}>{wording('tool-advanced-troubleshooting', 'detail-premise-03')}</div>
          <P style={{ lineHeight: 1.4, marginTop: 10 }}>
            {wording('tool-advanced-troubleshooting', 'detail-premise-04')}
          </P>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: D, fontSize: 32, fontWeight: 600, color: SEV.orange }}>
            {wording('tool-advanced-troubleshooting', 'detail-premise-05')}
          </div>
          <P style={{ lineHeight: 1.4, marginTop: 10 }}>
            {wording('tool-advanced-troubleshooting', 'detail-premise-06')}
          </P>
        </div>
      </div>
    </Panel>
  );
}
