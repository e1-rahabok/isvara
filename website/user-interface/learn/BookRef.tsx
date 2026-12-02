import { Fragment } from 'react';

// A place in the Book named by the page: "Part 4, SDDC vs IaaS", "Part 3 · MS Windows · Storage". The part number and the
// separators are the page's own words. Each title between them is the Book's text and carries the Book mark (R-WS-039).
export function BookRef({ text }: { text: string }) {
  const pieces = text.split(/( · |, )/);
  return (
    <>
      {pieces.map((p, i) =>
        i % 2 === 1 || /^Part \d+$/.test(p) ? <Fragment key={i}>{p}</Fragment> : <span key={i} data-source="book">{p}</span>,
      )}
    </>
  );
}
