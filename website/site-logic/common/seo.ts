// The site's share image (app/opengraph-image.tsx) for pages that set their own openGraph block.
// Next.js applies a file-based opengraph-image only to the segment that holds it unless a page sets
// openGraph itself, and almost every page does (for its own title and url), which would leave its
// share card blank. So each of those lists this image explicitly. /2am has its own card file.
export const OG_IMAGE = [{ url: '/opengraph-image?v=2', width: 1200, height: 630, alt: 'Isvara: ask iO how to run your private cloud well' }];
