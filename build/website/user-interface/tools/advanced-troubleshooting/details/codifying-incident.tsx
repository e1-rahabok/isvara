import { Panel, P, Rule, Box, Arrow, Flow, D, SEV } from '../shared';
import { useWording } from '@/site-logic/wording/WordingProvider';

export default function CodifyingIncidentDetail() {
  const wording = useWording();
  return (
    <Panel>
      <Flow>
        <Box tone="alert">{wording('tool-advanced-troubleshooting', 'detail-codifying-incident-01')}</Box>
        <Arrow />
        <Box>{wording('tool-advanced-troubleshooting', 'detail-codifying-incident-02')}</Box>
        <Arrow />
        <Box tone="accent">{wording('tool-advanced-troubleshooting', 'detail-codifying-incident-03')}</Box>
      </Flow>

      <P style={{ marginTop: 22 }}>
        {wording('tool-advanced-troubleshooting', 'detail-codifying-incident-04')}
      </P>

      <Rule />

      <div style={{ fontFamily: D, fontSize: 28, fontWeight: 600, color: SEV.red }}>
        {wording('tool-advanced-troubleshooting', 'detail-codifying-incident-05')}
      </div>

      <P style={{ marginTop: 10 }}>
        {wording('tool-advanced-troubleshooting', 'detail-codifying-incident-06')}
      </P>
    </Panel>
  );
}
