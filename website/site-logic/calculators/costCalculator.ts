// Cost & Price Calculator: the pure maths behind /tools/cost-calculator. Kept apart from the layout
// (user-interface/tools) and free of React, so the maths can be reused (an MCP tool, a test) without
// dragging the UI along. A faithful port of site-logic/calculators/workbooks/Cost and Price calculator.xlsx: the defaults
// reproduce its cached values ($169,000 budget per host, $758,000 a year saved across 1,000 VMs).
// The VKS/Kubernetes comparison sheet is not ported.

export type CostInput = {
  // Public cloud: annual price of a 4 vCPU / 16 GB / 0.5 TB VM, per hyperscaler
  aws: number; azure: number; gcp: number;
  vmVcpu: number; vmRam: number; vmDisk: number;
  cpuShare: number; ramShare: number;
  // Private cloud: host + budget
  cores: number; memory: number; memTiering: number;
  hypCpu: number; hypMem: number;
  haBuffer: number; planBuffer: number; cpuOC: number;
  tcoYears: number; otherCosts: number; elaDiscount: number; targetSavings: number; vcfPaid: number;
  // Savings at scale
  numVMs: number;
  // Cost rationing (for per-class price)
  cpuRation: number; ramRation: number;
};

/** The spreadsheet's own values. Fractions (shares, buffers, discounts) are 0..1, as in the sheet. */
export const COST_DEFAULTS: CostInput = {
  aws: 2501.64, azure: 1755.64, gcp: 1769.47,
  vmVcpu: 4, vmRam: 16, vmDisk: 0.5,
  cpuShare: 0.34, ramShare: 0.34,
  cores: 64, memory: 768, memTiering: 2,
  hypCpu: 12, hypMem: 64,
  haBuffer: 0.1, planBuffer: 0.15, cpuOC: 2,
  tcoYears: 5, otherCosts: 0.1, elaDiscount: 0.305, targetSavings: 0.5, vcfPaid: 250,
  numVMs: 1000,
  cpuRation: 0.23, ramRation: 0.35,
};

/** Class of service multipliers on compute (storage is the same for all). Silver is the standard VM. */
export const CLASS_MULT = { Gold: 2, Silver: 1, Bronze: 0.5 };

export function computeCost({
  aws, azure, gcp, vmVcpu, vmRam, vmDisk, cpuShare, ramShare, cores, memory, memTiering, hypCpu, hypMem,
  haBuffer, planBuffer, cpuOC, tcoYears, otherCosts, elaDiscount, targetSavings, vcfPaid, numVMs, cpuRation, ramRation,
}: CostInput) {
  const avg = (aws + azure + gcp) / 3; // 2008.92
  const diskShare = 1 - cpuShare - ramShare; // 0.32
  const unitCpu = (avg / vmVcpu) * cpuShare; // 170.76
  const unitRam = (avg / vmRam) * ramShare; // 42.69
  const unitDisk = (avg / vmDisk) * diskShare; // 1285.71

  // Clamp the physical quantities at 0: a Field cleared mid-edit commits 0, and without the clamp
  // the subtractions go negative and cascade into nonsense (-8 VMs/box, negative host counts,
  // negative dollar totals). At 0 the downstream divisions degrade to the '·' placeholder instead.
  // Defaults are untouched (all comfortably positive), so spreadsheet fidelity holds.
  const threads = cores * 2; // 128
  const usableThreads = Math.max(0, (threads - hypCpu) * (1 - haBuffer)); // 104.4
  const sellableThreads = Math.max(0, usableThreads * (1 - planBuffer)); // 88.74
  const totalBuffer = 1 - sellableThreads / threads; // 0.3067
  const sellableMem = Math.max(0, memory * (1 - haBuffer) * (1 - planBuffer) - hypMem); // 523.52
  const sellableMemTiered = sellableMem * memTiering; // 1047.04

  const vCpuSellable = sellableThreads * cpuOC; // 177.48
  const vmsPerBoxCpu = Math.floor(vCpuSellable / vmVcpu); // 44
  const vmsPerBoxMem = Math.floor(sellableMemTiered / vmRam); // 65
  const vmsPerBox = Math.min(vmsPerBoxCpu, vmsPerBoxMem); // 44

  const stdVm5yr = avg * tcoYears; // 10044.58
  const computeStorage = stdVm5yr * vmsPerBoxCpu; // 441961
  const budgetPerBox = computeStorage * (1 + otherCosts) * (1 - elaDiscount); // 337879
  const investPerEsxi = Math.round((budgetPerBox * (1 - targetSavings)) / 1000) * 1000; // 169000
  const vcfCost = vcfPaid * cores * tcoYears; // 80000
  const remaining = investPerEsxi - vcfCost; // 89000

  // Savings at scale
  const pubTotal = stdVm5yr * numVMs * (1 + otherCosts) * (1 - elaDiscount); // 7,679,080
  const esxiNeeded = Math.ceil(numVMs / vmsPerBox); // 23
  const privTotal = investPerEsxi * esxiNeeded; // 3,887,000
  const savingsYear = Math.trunc((pubTotal - privTotal) / tcoYears / 1000) * 1000; // 758,000 (ROUNDDOWN = trunc to 1000)
  const savingsPct = pubTotal > 0 ? (pubTotal - privTotal) / pubTotal : 0; // 0.494

  // Unit cost -> per-class private price for the standard VM. The sheet writes Unit Cost!D10 as
  // D9/5, but that 5 IS the TCO time frame — it is only a literal because the workbook has no cell
  // for it. Divide by tcoYears so the per-class prices actually respond to the input above them
  // (at the default 5 the value is unchanged: 169000/5 = 33800, matching the sheet).
  const costYear = investPerEsxi / Math.max(1, tcoYears); // 33800 at the sheet's 5-year default
  const diskCount = vmDisk * vmsPerBoxCpu; // 22 TB
  const diskRation = 1 - cpuRation - ramRation; // 0.42
  const ucCpu = (costYear * cpuRation) / sellableThreads; // 87.60 /thread
  const ucRam = (costYear * ramRation) / sellableMem; // 22.60 /GB
  const ucDisk = (costYear * diskRation) / diskCount; // 645.27 /TB
  const classMult = CLASS_MULT;
  const classPrice = (Object.keys(classMult) as (keyof typeof classMult)[]).map((k) => {
    const mlt = classMult[k];
    const price = vmVcpu * ucCpu * mlt + vmRam * ucRam * mlt + vmDisk * ucDisk;
    return { name: k, price, cheaper: avg > 0 ? 1 - price / avg : 0 };
  });

  return {
    avg, unitCpu, unitRam, unitDisk, diskShare,
    sellableThreads, sellableMem, sellableMemTiered, totalBuffer, vmsPerBoxCpu, vmsPerBoxMem, vmsPerBox,
    stdVm5yr, budgetPerBox, investPerEsxi, vcfCost, remaining,
    pubTotal, esxiNeeded, privTotal, savingsYear, savingsPct,
    classPrice,
    // Intermediates the layout draws beside the headline figures (same values, no new maths).
    threads, costYear, diskRation, ucCpu, ucRam, ucDisk,
  };
}

export type CostResult = ReturnType<typeof computeCost>;

const usd = (n: number) => (Number.isFinite(n) ? (n < 0 ? '-$' : '$') + Math.abs(Math.round(n)).toLocaleString('en-GB') : '·');

/** The question handed to Ask from the calculator. */
export const costSeed = (m: CostResult, i: CostInput) =>
  `I am building the private-cloud business case. Public cloud averages ${usd(m.avg)} a year for a ${i.vmVcpu} vCPU / ${i.vmRam} GB VM. ` +
  `My ${i.cores}-core, ${i.memory} GB hosts fit ${m.vmsPerBox} of those VMs each, on a budget of ${usd(m.investPerEsxi)} per host over ${i.tcoYears} years ` +
  `(VCF ${usd(m.vcfCost)}, leaving ${usd(m.remaining)} for hardware, admin and the data centre). Across ${Math.round(i.numVMs).toLocaleString('en-GB')} VMs that saves about ` +
  `${usd(m.savingsYear)} a year. How should I price Gold, Silver and Bronze, and what should I check before I present this case?`;
