import { Panel, P, Rule, Box, Arrow, Flow, Lead, INK, SEV, rgba } from '../shared';
import { useWording } from '@/site-logic/wording/WordingProvider';

// The three rails use a tighter 12px gap and 22px rules than the panel defaults, and their arrows
// are tinted to the row (red, faint, accent) at 22px rather than the 24px default.
export default function PerformanceTroubleshootingDetail() {
  const wording = useWording();
  return (
    <Panel>
      <Flow gap={12}>
        <Lead color={SEV.red}>{wording('tool-advanced-troubleshooting', 'detail-performance-troubleshooting-01')}</Lead>
        <Box tone="alert" size={24}>
          {wording('tool-advanced-troubleshooting', 'detail-performance-troubleshooting-02')}
        </Box>
        <Arrow color={rgba(SEV.red, 0.8)} size={22} />
        <Box size={24}>{wording('tool-advanced-troubleshooting', 'detail-performance-troubleshooting-03')}</Box>
        <Arrow color={rgba(SEV.red, 0.8)} size={22} />
        <Box tone="alert" size={24} color={SEV.red}>
          {wording('tool-advanced-troubleshooting', 'detail-performance-troubleshooting-04')}
        </Box>
      </Flow>

      <Rule margin="22px 0" color={INK.hairSoft} />

      <Flow gap={12}>
        <Lead color={SEV.amber}>{wording('tool-advanced-troubleshooting', 'detail-performance-troubleshooting-05')}</Lead>
        <Box tone="alert" size={24}>
          {wording('tool-advanced-troubleshooting', 'detail-performance-troubleshooting-06')}
        </Box>
        <Arrow size={22} />
        <Box size={24}>{wording('tool-advanced-troubleshooting', 'detail-performance-troubleshooting-07')}</Box>
        <Arrow size={22} />
        <Box size={24}>{wording('tool-advanced-troubleshooting', 'detail-performance-troubleshooting-08')}</Box>
        <Arrow size={22} />
        <Box size={24}>{wording('tool-advanced-troubleshooting', 'detail-performance-troubleshooting-09')}</Box>
        <Arrow size={22} />
        <Box tone="accent" size={24}>
          {wording('tool-advanced-troubleshooting', 'detail-performance-troubleshooting-10')}
        </Box>
      </Flow>

      <Rule margin="22px 0" color={INK.hairSoft} />

      <Flow gap={12}>
        <Lead color={INK.accent}>{wording('tool-advanced-troubleshooting', 'detail-performance-troubleshooting-11')}</Lead>
        <Box tone="accent" size={24}>
          {wording('tool-advanced-troubleshooting', 'detail-performance-troubleshooting-12')}
        </Box>
        <Arrow color={rgba(INK.accent, 0.8)} size={22} />
        <Box tone="accent" size={24}>
          {wording('tool-advanced-troubleshooting', 'detail-performance-troubleshooting-13')}
        </Box>
        <Arrow color={rgba(INK.accent, 0.8)} size={22} />
        <Box tone="accent" size={24}>
          {wording('tool-advanced-troubleshooting', 'detail-performance-troubleshooting-14')}
        </Box>
      </Flow>

      <P style={{ marginTop: 24 }}>
        {wording('tool-advanced-troubleshooting', 'detail-performance-troubleshooting-15')}
      </P>
    </Panel>
  );
}
