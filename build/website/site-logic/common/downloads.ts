import books from '@/book/books.json';
import packMeta from '@/site-logic/common/pack-meta.json';

// One description of everything the site gives away, shared by the /download page, the header link
// and the JSON-LD. The four groups are the four folders inside the complete pack, so the page and the
// archive can never describe different things.

type BookManifest = { id: string; title: string; altitude: string };

export type DownloadFile = { href: string; name: string; note: string };
export type DownloadGroup = {
  id: 'books' | 'tools' | 'diagrams' | 'reports';
  /** Folder name inside the pack. */
  folder: string;
  label: string;
  blurb: string;
  /** Heroicon-ish stroke path, drawn at 24x24. */
  icon: string;
  files: DownloadFile[];
};

export const PACK_HREF = '/api/download/pack';
export const PACK_NAME = 'Isvara Complete Pack.zip';
/** Written by scripts/build-pack.mjs on every rebuild; shown so nobody starts a 56 MB download blind. */
export const PACK_SIZE: string = packMeta.size;
export const PACK_FILES: number = packMeta.files;

export const GROUPS: DownloadGroup[] = [
  {
    id: 'books',
    folder: 'Books',
    label: 'Books',
    blurb: 'The field guide in four Parts, plus the executive summary.',
    icon: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20 M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z',
    files: (books as BookManifest[]).map((b) => ({
      href: `/api/download/${b.id}`,
      name: b.title,
      note: `${b.altitude} · PDF`,
    })),
  },
  {
    id: 'tools',
    folder: 'Tools',
    label: 'Spreadsheets',
    blurb: 'The two workbooks the calculators were ported from.',
    icon: 'M3 3h18v18H3z M3 9h18 M3 15h18 M9 3v18 M15 3v18',
    files: [
      { href: '/api/download/capacity-planner', name: 'Capacity Planning worksheet', note: 'XLSX' },
      { href: '/api/download/cost-calculator', name: 'Cost and Price calculator', note: 'XLSX' },
    ],
  },
  {
    id: 'diagrams',
    folder: 'Diagrams',
    label: 'Diagrams',
    blurb: 'Editable draw.io sources for the guide’s reference diagrams.',
    icon: 'M5 3h6v6H5z M13 15h6v6h-6z M8 9v6h8 M16 12v3',
    files: [
      { href: '/api/download/diagram-capacity-framework', name: 'Capacity Management Framework', note: 'draw.io' },
      { href: '/api/download/diagram-vm-cpu', name: 'Single VM CPU', note: 'draw.io' },
      { href: '/api/download/diagram-vm-memory', name: 'Single VM Memory', note: 'draw.io' },
      { href: '/api/download/diagram-two-realms', name: 'The 2 Realms', note: 'draw.io' },
      { href: '/api/download/diagram-vsphere-cluster', name: 'vSphere Cluster', note: 'draw.io' },
    ],
  },
  {
    id: 'reports',
    folder: 'Reports',
    label: 'Reports',
    blurb: 'Sample VCF Operations reports, as actually generated.',
    icon: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6 M9 13h6 M9 17h6',
    files: [
      { href: '/api/download/report-exec-summary', name: 'Executive Summary', note: 'PDF' },
      { href: '/api/download/report-capacity', name: 'Capacity', note: 'PDF' },
      { href: '/api/download/report-performance', name: 'Performance', note: 'PDF' },
      { href: '/api/download/report-configuration', name: 'Configuration', note: 'PDF' },
      { href: '/api/download/report-inventory', name: 'Inventory', note: 'PDF' },
    ],
  },
];
