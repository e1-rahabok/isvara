import { Panel, Kicker, P, Rule, Box, Arrow, Flow, INK, SEV } from '../shared';
import { useWording } from '@/site-logic/wording/WordingProvider';

export default function IncidentDetail() {
  const wording = useWording();
  return (
    <Panel>
      <Kicker color={SEV.red}>{wording('tool-advanced-troubleshooting', 'detail-incident-01')}</Kicker>
      <Flow style={{ marginTop: 18 }}>
        <Box tone="alert">{wording('tool-advanced-troubleshooting', 'detail-incident-02')}</Box>
        <Arrow color="rgba(var(--at-red-rgb, 255,111,100),.8)">{wording('tool-advanced-troubleshooting', 'detail-incident-03')}</Arrow>
        <Box>{wording('tool-advanced-troubleshooting', 'detail-incident-04')}</Box>
        <Arrow />
        <Box tone="accent">{wording('tool-advanced-troubleshooting', 'detail-incident-05')}</Box>
      </Flow>
      <Rule />
      <Kicker color={INK.accent}>{wording('tool-advanced-troubleshooting', 'detail-incident-06')}</Kicker>
      <Flow style={{ marginTop: 18 }}>
        <Box tone="accent">{wording('tool-advanced-troubleshooting', 'detail-incident-07')}</Box>
        <Arrow color="rgba(var(--at-accent-rgb, 53,227,161),.8)">{wording('tool-advanced-troubleshooting', 'detail-incident-08')}</Arrow>
        <Box>{wording('tool-advanced-troubleshooting', 'detail-incident-09')}</Box>
        <Box>{wording('tool-advanced-troubleshooting', 'detail-incident-10')}</Box>
      </Flow>
      <P style={{ marginTop: 22 }}>
        {wording('tool-advanced-troubleshooting', 'detail-incident-11')}
      </P>
    </Panel>
  );
}
