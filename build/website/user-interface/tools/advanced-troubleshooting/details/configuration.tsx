import { Panel, P, B, INK } from '../shared';
import { useWording } from '@/site-logic/wording/WordingProvider';

export default function ConfigurationDetail() {
  const wording = useWording();
  return (
    <Panel style={{ padding: '32px 36px' }}>
      <P>
        <B>{wording('tool-advanced-troubleshooting', 'detail-configuration-01')}</B> {wording('tool-advanced-troubleshooting', 'detail-configuration-02')}
      </P>
      <P style={{ marginTop: 16 }}>
        <B>{wording('tool-advanced-troubleshooting', 'detail-configuration-03')}</B> {wording('tool-advanced-troubleshooting', 'detail-configuration-04')}
      </P>
      <P style={{ marginTop: 16 }}>
        <B>{wording('tool-advanced-troubleshooting', 'detail-configuration-05')}</B> {wording('tool-advanced-troubleshooting', 'detail-configuration-06')}
      </P>
      <P size={26} color={INK.accent} style={{ marginTop: 22, paddingTop: 20, borderTop: `1px solid ${INK.hair}` }}>
        {wording('tool-advanced-troubleshooting', 'detail-configuration-07')}
      </P>
    </Panel>
  );
}
