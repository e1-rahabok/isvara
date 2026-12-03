'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef } from 'react';
import './cadence-map.css';

// The cadence map (R-DIAGRAM-005): the author's page, ported as HTML. The server writes the markup (cadenceMap.mjs); this adds what the
// original's scripts did: the two red escalation arrows and the VCF Operations bracket, placed from the boxes; the panels that the row
// buttons open and Escape closes. It also scales the 1,280-pixel canvas to the width of the screen.
const NS = 'http://www.w3.org/2000/svg';
const W = 1280;

export function CadenceMap({ html }: { html: string }) {
  const router = useRouter();
  const ref = useRef<HTMLDivElement>(null);
  const markup = useMemo(() => ({ __html: html }), [html]);

  useEffect(() => {
    const root = ref.current;
    const fit = root?.querySelector<HTMLElement>('[data-cadence-fit]');
    const canvas = root?.querySelector<HTMLElement>('[data-cadence-canvas]');
    if (!root || !fit || !canvas) return;
    const scale = () => Math.min(1, fit.clientWidth / W) || 1;

    const place = () => {
      const s = scale();
      canvas.style.transform = s < 1 ? `scale(${s})` : '';
      fit.style.height = `${canvas.offsetHeight * s}px`;
      const c = canvas.getBoundingClientRect();
      const box = (el: Element) => { const r = el.getBoundingClientRect(); return { x: (r.left - c.left) / s, y: (r.top - c.top) / s, w: r.width / s, h: r.height / s }; };
      // The escalation arrows: from the bottom of the NOC bar on the Alerts row to the left end of the L2 and Security bars.
      const svg = canvas.querySelector('#esc');
      const src = canvas.querySelectorAll('.grid > .cell .tag.noc')[1];
      const l2 = canvas.querySelector('.dash .tag.l2');
      const sec = canvas.querySelector('.dash .tag.sec');
      if (svg && src && l2 && sec) {
        svg.setAttribute('height', String(canvas.offsetHeight));
        while (svg.firstChild) svg.removeChild(svg.firstChild);
        const arrow = (a: ReturnType<typeof box>, d: ReturnType<typeof box>) => {
          const R = 14, sx = a.x + a.w / 2, sy = a.y + a.h, ey = d.y + d.h / 2, ex = d.x;
          const p = document.createElementNS(NS, 'path');
          p.setAttribute('d', `M${sx},${sy} V${ey - R} Q${sx},${ey} ${sx + R},${ey} H${ex - 2}`);
          for (const [k, v] of Object.entries({ fill: 'none', stroke: '#E8786B', 'stroke-width': '3', 'stroke-linejoin': 'round', 'stroke-linecap': 'round', 'stroke-dasharray': '9 8', class: 'flow', opacity: '0.9' })) p.setAttribute(k, v);
          svg.appendChild(p);
          const h = document.createElementNS(NS, 'polygon');
          h.setAttribute('points', `${ex - 9},${ey - 5} ${ex},${ey} ${ex - 9},${ey + 5}`);
          h.setAttribute('fill', '#E8786B');
          svg.appendChild(h);
        };
        const a = box(src);
        arrow(a, box(l2));
        arrow(a, box(sec));
      }
      // The bracket along the four row labels.
      const labels = canvas.querySelectorAll('.rowlabel');
      const line = canvas.querySelector<HTMLElement>('#vcf .vcf-line');
      const title = canvas.querySelector<HTMLElement>('#vcf .vcf-title');
      if (labels.length >= 4 && line && title) {
        const first = box(labels[0]), last = box(labels[3]);
        const top = first.y, H = last.y + last.h - top, lineX = first.x - 14;
        Object.assign(line.style, { left: `${lineX}px`, top: `${top}px`, height: `${H}px` });
        Object.assign(title.style, { width: `${H}px`, left: `${lineX - 16 - H / 2}px`, top: `${top + H / 2 - 10}px` });
      }
    };

    place();
    const ro = new ResizeObserver(place);
    ro.observe(fit);
    ro.observe(canvas);
    document.fonts?.ready.then(place).catch(() => {});

    const onClick = (e: MouseEvent) => {
      const t = e.target instanceof Element ? e.target : null;
      const btn = t?.closest('.rep-btn');
      if (btn) {
        const panel = canvas.querySelector(`#${btn.getAttribute('aria-controls')}`);
        const open = !panel?.classList.contains('open');
        panel?.classList.toggle('open', open);
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        return;
      }
      const a = t?.closest('a[href^="/"]');
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      router.push(a.getAttribute('href') as string);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      canvas.querySelectorAll('.rep-panel.open').forEach((p) => p.classList.remove('open'));
      canvas.querySelectorAll('.rep-btn').forEach((b) => b.setAttribute('aria-expanded', 'false'));
    };
    root.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    return () => { ro.disconnect(); root.removeEventListener('click', onClick); document.removeEventListener('keydown', onKey); };
  }, [router]);

  return <div ref={ref} dangerouslySetInnerHTML={markup} />;
}
