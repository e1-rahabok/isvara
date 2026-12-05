import { after } from 'next/server';
import fs from 'node:fs';
import path from 'node:path';
import { recordDownload } from '@/site-logic/telemetry/downloadLog';

// The spreadsheet of the technical note on capacity planning (R-CONTENT-025): a download, with no page. The file is the export's,
// kept in book/notes, and linked from the sections of the Book that the list of notes names.
export const runtime = 'nodejs';

const FILE = 'Capacity Planning Stage.xlsx';

export function GET() {
  after(() => recordDownload('capacity-planning-stage').catch(() => {}));
  const data = fs.readFileSync(path.join(process.cwd(), 'book/notes', FILE));
  return new Response(new Uint8Array(data), {
    headers: {
      'content-type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'content-disposition': `attachment; filename="${FILE}"`,
    },
  });
}
