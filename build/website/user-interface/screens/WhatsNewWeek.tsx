import Link from '@/user-interface/frame/PageLink';
import { KIND_LABEL, KIND_ORDER, type Entry } from '@/site-logic/weekly-changes/whatsNew';

const long = (d: string) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

/** One week of What's New. On the list, the title links to the week's own page; on that page it is left out. */
export function WhatsNewWeek({ e, onOwnPage = false }: { e: Entry; onOwnPage?: boolean }) {
  return (
    <section id={e.week} aria-labelledby={onOwnPage ? undefined : `${e.week}-title`}>
      {!onOwnPage && (
        <h2 id={`${e.week}-title`}>
          <Link href={`/whats-new/${e.week}`}>{e.title}</Link>
        </h2>
      )}
      <p>
        <time dateTime={e.from}>{long(e.from)}</time> to <time dateTime={e.to}>{long(e.to)}</time>
      </p>
      <p>{e.summary}</p>
      {KIND_ORDER.map((k) => {
        const list = e.changes.filter((c) => c.kind === k);
        if (!list.length) return null;
        return (
          <div key={k}>
            <h3>{KIND_LABEL[k]}</h3>
            <ul>
              {list.map((c) => (
                <li key={c.title}>
                  <Link href={c.href}>{c.title}</Link>. {c.text}
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </section>
  );
}
