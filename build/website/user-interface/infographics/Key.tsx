import './architecture-map.css';

// The key of a picture (R-CONTENT-030): what each colour means, in words. The words come from the page's wording file through the caller.
export type KeyItem = { id: string; label: string; system?: string; colour?: string };

export function Key({ title, items, note }: { title: string; items: KeyItem[]; note?: string }) {
  return (
    <div className="key" data-key>
      <p className="key-title">{title}</p>
      <ul className="key-list">
        {items.map((i) => (
          <li key={i.id} data-key-item={i.id}>
            <span className={i.colour ? 'key-swatch key-bar' : 'key-swatch'} data-system={i.system} style={i.colour ? ({ '--bar': i.colour } as React.CSSProperties) : undefined} aria-hidden="true" />
            {i.label}
          </li>
        ))}
      </ul>
      {note ? <p className="key-note">{note}</p> : null}
    </div>
  );
}
