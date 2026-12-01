'use client';

import { memo, useMemo } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { citesOf, hrefFor } from '../frame/model';
import { MONO } from '../frame/ui';

// One iO answer, rendered from the real Markdown the chat route streams. Each /read/... citation
// keeps its link text and gains the design's numbered chip, numbered like the source pills under
// the answer (citesOf). External links (searchTechDocs citations to techdocs.broadcom.com and the
// like) open in a new tab, as they did in the site's old panel. Code-split (react-markdown +
// remark-gfm) like components/Markdown.tsx, and memo'd so finished answers are not re-parsed per
// stream chunk.

const chip: React.CSSProperties = { display: 'inline-grid', placeItems: 'center', minWidth: '19px', height: '19px', margin: '0 2px 0 3px', padding: '0 5px', boxSizing: 'border-box', borderRadius: '5px', background: 'color-mix(in oklch, var(--accent-fill) 20%, transparent)', fontFamily: MONO, fontSize: '11px', fontWeight: '600', lineHeight: '19px', color: 'var(--accent)', verticalAlign: '2px', cursor: 'pointer', animation: 'isv-rise .25s ease both' };

function Answer({ text, onNavigate }: { text: string; onNavigate: (href: string) => void }) {
  const components = useMemo<Components>(() => {
    const index = new Map(citesOf(text).map((c) => [c.href, c.n]));
    return {
      a({ node, href, children, ...rest }) {
        void node; // react-markdown metadata, not a DOM attribute
        const h = href ?? '';
        if (!h.startsWith('/')) return <a href={h} target="_blank" rel="noopener noreferrer" {...rest}>{children}</a>;
        const n = index.get(h);
        const go = (e: React.MouseEvent) => {
          // Modified and middle clicks open a tab as usual; a plain click navigates client-side so
          // the chat thread (held in AgentProvider) survives the trip to the reader.
          if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
          e.preventDefault();
          onNavigate(h);
        };
        return (
          <>
            <a href={hrefFor(h)} onClick={go} {...rest}>{children}</a>
            {/* data-cite-chip: the Ask screen's Copy hides these so a copied answer reads as prose. */}
            {n != null && <span aria-hidden="true" data-cite-chip="" className="h-cite" onClick={() => onNavigate(h)} style={chip}>{n}</span>}
          </>
        );
      },
    };
  }, [text, onNavigate]);

  return (
    <div className="sig-md">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>{text}</ReactMarkdown>
    </div>
  );
}

export default memo(Answer);
