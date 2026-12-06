import type { ArchView } from '@/site-logic/infographics/architectureView';
import './architecture-map.css';

// The list "Built with" under the infographic (R-CONTENT-030): each product the boxes name, its owner's site, what it does here and its
// licence. The words come from the page's wording file through the view; no sentence is typed here.
export function BuiltWith({ view }: { view: ArchView }) {
  const b = view.builtWith;
  return (
    <section className="arch-built" aria-labelledby="built-with-heading">
      <h3 id="built-with-heading">{b.title}</h3>
      <p>{b.intro}</p>
      <ul>
        {b.items.map((it) => (
          <li key={it.id} data-built-with={it.id}>
            <a href={it.href} target="_blank" rel="noopener noreferrer">{it.name}</a>{it.rest}
            {it.licence ? <span className="arch-lic" data-licence>{it.licence}</span> : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
