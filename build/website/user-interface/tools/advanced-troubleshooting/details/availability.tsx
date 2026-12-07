import { Panel, P, Rule, Box, Arrow, Flow, Lead, INK, SEV } from '../shared';
import { useWording } from '@/site-logic/wording/WordingProvider';

export default function AvailabilityDetail() {
  const wording = useWording();
  return (
    <Panel>
      <Flow gap={12}>
        <Lead color={SEV.red}>{wording('tool-advanced-troubleshooting', 'detail-availability-01')}</Lead>
        <Box tone="alert" size={24}>
          {wording('tool-advanced-troubleshooting', 'detail-availability-02')}
        </Box>
        <Arrow size={22} />
        <Box size={24}>{wording('tool-advanced-troubleshooting', 'detail-availability-03')}</Box>
        <Arrow size={22} color="rgba(var(--at-red-rgb, 255,111,100),.8)" />
        <Box size={24}>{wording('tool-advanced-troubleshooting', 'detail-availability-04')}</Box>
        <Arrow size={22} color="rgba(var(--at-red-rgb, 255,111,100),.8)">
          {wording('tool-advanced-troubleshooting', 'detail-availability-05')}
        </Arrow>
        <Box size={24}>{wording('tool-advanced-troubleshooting', 'detail-availability-06')}</Box>
        <Arrow size={22} color="rgba(var(--at-red-rgb, 255,111,100),.8)" />
        <Box size={24}>{wording('tool-advanced-troubleshooting', 'detail-availability-07')}</Box>
      </Flow>
      <Rule margin="22px 0" color={INK.hairSoft} />
      <Flow gap={12}>
        <Lead color={SEV.amber}>{wording('tool-advanced-troubleshooting', 'detail-availability-08')}</Lead>
        <Box tone="alert" size={24}>
          {wording('tool-advanced-troubleshooting', 'detail-availability-09')}
        </Box>
        <Arrow size={22} />
        <Box size={24}>{wording('tool-advanced-troubleshooting', 'detail-availability-10')}</Box>
        <Arrow size={22} />
        <Box size={24}>{wording('tool-advanced-troubleshooting', 'detail-availability-11')}</Box>
        <Arrow size={22} />
        <Box tone="accent" size={24}>
          {wording('tool-advanced-troubleshooting', 'detail-availability-12')}
        </Box>
      </Flow>
      <Rule margin="22px 0" color={INK.hairSoft} />
      <Flow gap={12}>
        <Lead color={INK.accent}>{wording('tool-advanced-troubleshooting', 'detail-availability-13')}</Lead>
        <Box tone="accent" size={24}>
          {wording('tool-advanced-troubleshooting', 'detail-availability-14')}
        </Box>
        <Arrow size={22} color="rgba(var(--at-accent-rgb, 53,227,161),.8)" />
        <Box tone="accent" size={24}>
          {wording('tool-advanced-troubleshooting', 'detail-availability-15')}
        </Box>
      </Flow>
      <P style={{ marginTop: 24 }}>
        {wording('tool-advanced-troubleshooting', 'detail-availability-16')}
      </P>
    </Panel>
  );
}
