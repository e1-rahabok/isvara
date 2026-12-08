// Refreshes site-logic/calculators/cloud-prices.json: the public cloud prices that the TCO calculator starts from (R-TOOL-012).
//
//   node scripts/refresh-cloud-prices.mjs            fetch the three price lists and write the file
//   node scripts/refresh-cloud-prices.mjs --check    fetch nothing; check that the file is whole and not older than 45 days
//   node scripts/refresh-cloud-prices.mjs --selftest check the parsers on planted rows
//
// The reference VM is 4 vCPU, 16 GB memory and 500 GB of SSD, committed for one year and paid in advance, in a United States
// region, on a current Intel Xeon (5th generation) or AMD EPYC (4th generation) host.
//   AWS    the Price List bulk file of Amazon EC2 for US East (N. Virginia): m7a.xlarge, Linux, shared tenancy, standard
//          reserved for 1 year, all upfront; and the EBS gp3 price for one GB for a month.
//   Azure  the Azure Retail Prices API: D4s v6, East US, 1 year reservation; and the Standard SSD E20 disk (512 GiB), a month.
//   Google the Cloud Billing catalog, read through the public copy that Cyclenerd/google-cloud-pricing-cost-calculator builds
//          from it every day: c4-standard-4, us-central1, 1 year committed use; and the balanced persistent disk, one GB a month.
//          Google's own catalog API needs an API key; this copy needs none.
// The run is monthly (.github/workflows/refresh-cloud-prices.yml) on the first day of the month; a run that cannot read a price
// stops and writes nothing, so the page keeps the last good file and its date.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { Readable } from 'node:stream';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, '..', 'site-logic', 'calculators', 'cloud-prices.json');
const DISK_GB = 500;
const MAX_AGE_DAYS = 45;
const UA = { 'user-agent': 'isvara-price-refresh' };

/** One CSV line into its fields: quoted fields, doubled quotes inside. */
export function csvFields(line) {
  const out = [];
  let i = 0;
  while (i <= line.length) {
    if (line[i] === '"') {
      let v = ''; i++;
      while (i < line.length) {
        if (line[i] === '"') { if (line[i + 1] === '"') { v += '"'; i += 2; continue; } i++; break; }
        v += line[i++];
      }
      out.push(v);
      i++;
    } else {
      const j = line.indexOf(',', i);
      const end = j === -1 ? line.length : j;
      out.push(line.slice(i, end));
      i = end + 1;
    }
  }
  return out;
}

/** The two prices of AWS from the lines of the EC2 price list (a CSV). */
export async function readAws(lines) {
  let header = null;
  let compute = null;
  let disk = null;
  for await (const line of lines) {
    if (!header) { if (line.startsWith('"SKU"')) header = csvFields(line).reduce((m, n, i) => ((m[n] = i), m), {}); continue; }
    const wantCompute = line.includes('"m7a.xlarge"') && line.includes('"Reserved"') && line.includes('"All Upfront"');
    const wantDisk = line.includes('"gp3"') && line.includes('"GB-Mo"');
    if (!wantCompute && !wantDisk) continue;
    const f = csvFields(line);
    const at = (n) => f[header[n]];
    if (at('Location') !== 'US East (N. Virginia)') continue;
    if (wantCompute && at('Instance Type') === 'm7a.xlarge' && at('TermType') === 'Reserved' && at('LeaseContractLength') === '1yr'
      && at('PurchaseOption') === 'All Upfront' && at('OfferingClass') === 'standard' && at('Operating System') === 'Linux'
      && at('Tenancy') === 'Shared' && at('Pre Installed S/W') === 'NA' && at('CapacityStatus') === 'Used' && at('Unit') === 'Quantity') {
      compute = Number(at('PricePerUnit'));
    }
    if (wantDisk && at('Product Family') === 'Storage' && at('Volume API Name') === 'gp3' && at('Unit') === 'GB-Mo' && !at('PriceDescription').includes('multi-az') && Number(at('StartingRange') || 0) === 0) {
      disk = Number(at('PricePerUnit'));
    }
  }
  if (!(compute > 0) || !(disk > 0)) throw new Error(`AWS: price not found (compute ${compute}, disk ${disk})`);
  return { computeYear: compute, diskGbMonth: disk };
}

async function getJson(url, tries = 6) {
  for (let n = 0; n < tries; n++) {
    const r = await fetch(url, { headers: UA });
    if (r.ok) return r.json();
    if (r.status !== 429 && r.status < 500) throw new Error(`${url}: HTTP ${r.status}`);
    await new Promise((ok) => setTimeout(ok, 2000 * 2 ** n));
  }
  throw new Error(`${url}: too many tries`);
}

async function azureItems(filter) {
  let url = `https://prices.azure.com/api/retail/prices?currencyCode=USD&$filter=${encodeURIComponent(filter)}`;
  const items = [];
  while (url) { const d = await getJson(url); items.push(...d.Items); url = d.NextPageLink; }
  return items;
}

/** The two prices of Azure from the rows of the retail prices API. */
export function pickAzure(vmRows, diskRows) {
  const vm = vmRows.find((r) => r.type === 'Reservation' && r.reservationTerm === '1 Year' && r.skuName === 'D4s v6' && r.armRegionName === 'eastus');
  const disk = diskRows.find((r) => r.skuName === 'E20 LRS' && r.meterName === 'E20 LRS Disk' && r.unitOfMeasure === '1/Month' && r.armRegionName === 'eastus');
  if (!vm || !disk) throw new Error('Azure: price not found');
  return { computeYear: vm.retailPrice, diskMonth512GiB: disk.retailPrice };
}

/** The lines of a YAML file into the values at the paths that Google's prices need (a small reader for maps of scalars). */
export function yamlValue(lines, path) {
  const stack = [];
  for (const raw of lines) {
    const m = /^( *)([A-Za-z0-9_.-]+):(?: (.*))?$/.exec(raw);
    if (!m) continue;
    const depth = m[1].length / 2;
    stack.length = depth;
    stack[depth] = m[2];
    if (m[3] !== undefined && stack.join('/') === path.join('/')) return m[3];
  }
  return undefined;
}

async function readGoogle() {
  const url = 'https://raw.githubusercontent.com/Cyclenerd/google-cloud-pricing-cost-calculator/master/pricing.yml';
  const r = await fetch(url, { headers: UA });
  if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
  const lines = (await r.text()).split('\n');
  const month1y = Number(yamlValue(lines, ['compute', 'instance', 'c4-standard-4', 'cost', 'us-central1', 'month_1y']));
  const disk = Number(yamlValue(lines, ['compute', 'storage', 'balanced', 'cost', 'us-central1', 'month']));
  if (!(month1y > 0) || !(disk > 0)) throw new Error(`Google: price not found (${month1y}, ${disk})`);
  return { computeMonth: month1y, diskGbMonth: disk };
}

const round = (x) => Math.round(x * 100) / 100;

async function fetchAll() {
  const awsUrl = 'https://pricing.us-east-1.amazonaws.com/offers/v1.0/aws/AmazonEC2/current/us-east-1/index.csv';
  const res = await fetch(awsUrl, { headers: UA });
  if (!res.ok || !res.body) throw new Error(`${awsUrl}: HTTP ${res.status}`);
  const aws = await readAws(createInterface({ input: Readable.fromWeb(res.body), crlfDelay: Infinity }));
  const azure = pickAzure(
    await azureItems("armSkuName eq 'Standard_D4s_v6' and armRegionName eq 'eastus' and priceType eq 'Reservation'"),
    await azureItems("serviceName eq 'Storage' and armRegionName eq 'eastus' and skuName eq 'E20 LRS'"),
  );
  const google = await readGoogle();
  const today = new Date().toISOString().slice(0, 10);
  const d = new Date(`${today}T00:00:00Z`);
  const next = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1)).toISOString().slice(0, 10);
  return {
    updated: today, next,
    vm: { vcpu: 4, memoryGB: 16, diskGB: DISK_GB, term: '1 year, paid in advance' },
    providers: {
      aws: { computeYear: round(aws.computeYear), diskMonth: round(aws.diskGbMonth * DISK_GB), source: 'AWS Price List bulk file, Amazon EC2, US East (N. Virginia)', machine: 'm7a.xlarge', disk: 'gp3' },
      azure: { computeYear: round(azure.computeYear), diskMonth: round(azure.diskMonth512GiB), source: 'Azure Retail Prices API, East US', machine: 'D4s v6', disk: 'Standard SSD E20 (512 GiB)' },
      google: { computeYear: round(google.computeMonth * 12), diskMonth: round(google.diskGbMonth * DISK_GB), source: 'Google Cloud Billing catalog, us-central1', machine: 'c4-standard-4', disk: 'Balanced persistent disk' },
    },
  };
}

/** The file is whole: three providers, each with two positive prices, and a date not older than 45 days. */
export function problemsOf(file, now = new Date()) {
  const out = [];
  if (!/^\d{4}-\d{2}-\d{2}$/.test(file.updated ?? '')) out.push('no date of the last update');
  else if ((now - new Date(`${file.updated}T00:00:00Z`)) / 86400000 > MAX_AGE_DAYS) out.push(`the prices are older than ${MAX_AGE_DAYS} days`);
  for (const id of ['aws', 'azure', 'google']) {
    const p = file.providers?.[id];
    if (!p || !(p.computeYear > 0) || !(p.diskMonth > 0)) out.push(`no price for ${id}`);
  }
  return out;
}

if (process.argv.includes('--selftest')) {
  const csv = [
    '"SKU","PriceDescription","Location","Instance Type","TermType","LeaseContractLength","PurchaseOption","OfferingClass","Operating System","Tenancy","Pre Installed S/W","CapacityStatus","Unit","PricePerUnit","Product Family","Volume API Name","StartingRange"',
    '"a","","US East (N. Virginia)","m7a.xlarge","Reserved","1yr","All Upfront","standard","Linux","Shared","NA","Used","Quantity","1000.5","Compute Instance","",""',
    '"b","","US East (N. Virginia)","m7a.xlarge","Reserved","1yr","All Upfront","standard","Linux","Shared","NA","Used","Hrs","0.0000","Compute Instance","",""',
    '"d","$0.16 per GB-month of gp3 with multi-az-1","US East (N. Virginia)","","OnDemand","","","","","","","","GB-Mo","0.16","Storage","gp3","0"',
    '"c","$0.08 per GB-month","US East (N. Virginia)","","OnDemand","","","","","","","","GB-Mo","0.08","Storage","gp3","0"',
  ];
  const aws = await readAws((async function* () { yield* csv; })());
  const az = pickAzure(
    [{ type: 'Reservation', reservationTerm: '1 Year', skuName: 'D4s v6', armRegionName: 'eastus', retailPrice: 1095 }],
    [{ skuName: 'E20 LRS', meterName: 'E20 LRS Disk', unitOfMeasure: '1/Month', armRegionName: 'eastus', retailPrice: 38.4 }],
  );
  const yml = ['compute:', '  instance:', '    c4-standard-4:', '      cost:', '        us-central1:', '          month_1y: 90.5', '  storage:', '    balanced:', '      cost:', '        us-central1:', '          month: 0.1'];
  const bad = [
    aws.computeYear !== 1000.5 && 'AWS compute', aws.diskGbMonth !== 0.08 && 'AWS disk', az.computeYear !== 1095 && 'Azure compute', az.diskMonth512GiB !== 38.4 && 'Azure disk',
    yamlValue(yml, ['compute', 'instance', 'c4-standard-4', 'cost', 'us-central1', 'month_1y']) !== '90.5' && 'Google compute',
    yamlValue(yml, ['compute', 'storage', 'balanced', 'cost', 'us-central1', 'month']) !== '0.1' && 'Google disk',
    csvFields('"a,b","c""d",e').join('|') !== 'a,b|c"d|e' && 'csv',
    problemsOf({ updated: '2020-01-01', providers: {} }).length < 2 && 'check of an old, empty file',
  ].filter(Boolean);
  if (bad.length) { console.error('refresh-cloud-prices selftest failed:', bad.join(', ')); process.exit(1); }
  console.log('refresh-cloud-prices selftest: planted rows read, an old and empty file fails');
} else if (process.argv.includes('--check')) {
  if (!existsSync(OUT)) { console.error('cloud-prices.json is missing'); process.exit(1); }
  const p = problemsOf(JSON.parse(readFileSync(OUT, 'utf8')));
  if (p.length) { console.error(`cloud-prices.json: ${p.join('; ')}`); process.exit(1); }
  console.log('cloud-prices.json: whole and recent');
} else {
  const file = await fetchAll();
  const p = problemsOf(file);
  if (p.length) { console.error(p.join('; ')); process.exit(1); }
  writeFileSync(OUT, `${JSON.stringify(file, null, 2)}\n`);
  console.log(`cloud-prices.json written, updated ${file.updated}, next ${file.next}`, JSON.stringify(file.providers));
}
