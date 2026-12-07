import { Fragment } from 'react';

// A place in the Book named by the page: "Part 4, SDDC vs IaaS", "Part 3 · MS Windows · Storage". The part number and the
// separators are the page's own words. Each title between them is the Book's text and carries the Book mark (R-WS-039).
// Neighbouring words of the page stay one text node, so the line reads as one line.
export function BookRef({ text }: { text: string }) {
  const pieces = text.split(/( · |, )/);
  const out: { text: string; book: boolean }[] = [];
  pieces.forEach((p, i) => {
    const book = !(i % 2 === 1 || /^Part \d+$/.test(p));
    const last = out[out.length - 1];
    if (!book && last && !last.book) last.text += p;
    else out.push({ text: p, book });
  });
  return (
    <>
      {out.map((o, i) => (o.book ? <span key={i} data-source="book">{o.text}</span> : <Fragment key={i}>{o.text}</Fragment>))}
    </>
  );
}
