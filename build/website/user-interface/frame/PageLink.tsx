import NextLink from 'next/link';
import type { ComponentProps } from 'react';

/** A link that does not fetch its target ahead of the click (R-PERF-001). Next.js fetches the data of every link that scrolls
 *  into view; on the learning pages that is more than 600 kB of course and framework data that competes with the page the visitor
 *  came for. A page that wants the fetch asks for it with `prefetch`. */
export default function Link({ prefetch = false, ...props }: ComponentProps<typeof NextLink>) {
  return <NextLink prefetch={prefetch} {...props} />;
}
