/**
 * Centralized domain calculation engine for LEO Textile Production & Inventory ERP.
 * All financial values are handled in integer paise.
 * Never combines incompatible textile measurement units.
 */

export type WeightUnit = 'g' | 'kg' | 't';
export type LengthUnit = 'mm' | 'cm' | 'm' | 'yd';

const WEIGHT_TO_KG: Record<WeightUnit, number> = {
  g: 0.001,
  kg: 1,
  t: 1000,
};

const LENGTH_TO_M: Record<LengthUnit, number> = {
  mm: 0.001,
  cm: 0.01,
  m: 1,
  yd: 0.9144,
};

export function convertWeight(qty: number, from: WeightUnit, to: WeightUnit): number {
  if (!Number.isFinite(qty) || qty < 0) return 0;
  return roundPrecision((qty * WEIGHT_TO_KG[from]) / WEIGHT_TO_KG[to], 4);
}

export function convertLength(qty: number, from: LengthUnit, to: LengthUnit): number {
  if (!Number.isFinite(qty) || qty < 0) return 0;
  return roundPrecision((qty * LENGTH_TO_M[from]) / LENGTH_TO_M[to], 4);
}

/**
 * Product-specific packaging conversion (e.g. cones -> kg).
 * Requires explicit product-specific net weight per package.
 */
export function convertPackagesToKg(packageCount: number, netWeightPerPackageKg: number): number {
  if (packageCount < 0 || netWeightPerPackageKg <= 0) {
    throw new Error('Package count must be non-negative and net weight per package must be positive.');
  }
  return roundPrecision(packageCount * netWeightPerPackageKg, 3);
}

/**
 * Theoretical fabric weight estimate:
 * Weight (kg) = Length (m) × Width (m) × GSM ÷ 1,000
 * Marked as a theoretical estimate — actual weighed inventory remains separate.
 */
export function estimateFabricWeightKg(lengthM: number, widthCm: number, gsm: number): number {
  if (lengthM <= 0 || widthCm <= 0 || gsm <= 0) return 0;
  const widthM = widthCm / 100;
  return roundPrecision((lengthM * widthM * gsm) / 1000, 3);
}

export function roundPrecision(value: number, decimals = 2): number {
  const factor = Math.pow(10, decimals);
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

/**
 * Calculate BOM material requirement including allowance without double counting.
 */
export function calcBomGrossRequirement(
  plannedOutput: number,
  baseOutput: number,
  materialQtyPerBase: number,
  allowancePercent: number
): { netQty: number; allowanceQty: number; grossQty: number } {
  if (baseOutput <= 0 || plannedOutput <= 0) {
    return { netQty: 0, allowanceQty: 0, grossQty: 0 };
  }
  const netQty = roundPrecision((plannedOutput / baseOutput) * materialQtyPerBase, 3);
  const allowanceQty = roundPrecision(netQty * (Math.max(0, allowancePercent) / 100), 3);
  return {
    netQty,
    allowanceQty,
    grossQty: roundPrecision(netQty + allowanceQty, 3),
  };
}

/**
 * MRP net requirement & shortage calculation.
 * Excludes quality-held / rejected stock.
 */
export function calcMrpShortage(params: {
  grossRequirement: number;
  eligibleAvailableStock: number;
  reservedQty: number;
  expectedReceipts: number;
  safetyStock: number;
}): { projectedAvailable: number; netShortage: number; suggestedOrderQty: number } {
  const { grossRequirement, eligibleAvailableStock, reservedQty, expectedReceipts, safetyStock } = params;
  const effectiveSupply = Math.max(0, eligibleAvailableStock - reservedQty) + Math.max(0, expectedReceipts);
  const projectedAvailable = roundPrecision(effectiveSupply - grossRequirement, 2);
  const deficit = grossRequirement + safetyStock - effectiveSupply;
  const netShortage = deficit > 0 ? roundPrecision(deficit, 2) : 0;
  return {
    projectedAvailable,
    netShortage,
    suggestedOrderQty: netShortage > 0 ? Math.ceil(netShortage) : 0,
  };
}

/**
 * Available inventory stock calculation (never negative for physical stock).
 */
export function calcAvailableStock(physical: number, reserved: number, qualityHeld: number): number {
  return Math.max(0, roundPrecision(physical - reserved - qualityHeld, 3));
}

/**
 * Machine capacity hours estimation.
 */
export function calcCapacityHours(
  plannedQty: number,
  ratePerHour: number,
  setupMinutes = 0
): { runHours: number; setupHours: number; totalHours: number } {
  if (ratePerHour <= 0 || plannedQty <= 0) {
    return { runHours: 0, setupHours: roundPrecision(setupMinutes / 60, 2), totalHours: roundPrecision(setupMinutes / 60, 2) };
  }
  const runHours = roundPrecision(plannedQty / ratePerHour, 2);
  const setupHours = roundPrecision(Math.max(0, setupMinutes) / 60, 2);
  return { runHours, setupHours, totalHours: roundPrecision(runHours + setupHours, 2) };
}

/**
 * Schedule overlap detection for a single machine.
 */
export function hasScheduleOverlap(
  aStart: string,
  aEnd: string,
  bStart: string,
  bEnd: string
): boolean {
  const s1 = new Date(aStart).getTime();
  const e1 = new Date(aEnd).getTime();
  const s2 = new Date(bStart).getTime();
  const e2 = new Date(bEnd).getTime();
  if ([s1, e1, s2, e2].some(Number.isNaN)) return false;
  return s1 < e2 && s2 < e1;
}

/**
 * Production yield percentage (only for comparable units).
 */
export function calcYieldPercent(acceptedOutput: number, comparableInput: number): number | null {
  if (comparableInput <= 0 || acceptedOutput < 0) return null;
  return roundPrecision((acceptedOutput / comparableInput) * 100, 1);
}

/**
 * Illustrative OEE metrics (safely handles zero denominators).
 */
export function calcIllustrativeOEE(params: {
  plannedProductionMinutes: number;
  runningMinutes: number;
  actualOutput: number;
  referenceRatePerHour: number;
  goodOutput: number;
}): { availability: number; performance: number; quality: number; oee: number } | null {
  const { plannedProductionMinutes, runningMinutes, actualOutput, referenceRatePerHour, goodOutput } = params;
  if (plannedProductionMinutes <= 0 || runningMinutes <= 0 || referenceRatePerHour <= 0 || actualOutput <= 0) {
    return null;
  }
  const availability = Math.min(1, Math.max(0, runningMinutes / plannedProductionMinutes));
  const theoreticalOutput = (runningMinutes / 60) * referenceRatePerHour;
  const performance = theoreticalOutput > 0 ? Math.min(1, Math.max(0, actualOutput / theoreticalOutput)) : 0;
  const quality = Math.min(1, Math.max(0, goodOutput / actualOutput));
  const oee = availability * performance * quality;
  return {
    availability: roundPrecision(availability * 100, 1),
    performance: roundPrecision(performance * 100, 1),
    quality: roundPrecision(quality * 100, 1),
    oee: roundPrecision(oee * 100, 1),
  };
}

/**
 * Fabric roll splitting reconciliation.
 */
export function calcRollSplit(
  originalLengthM: number,
  originalWeightKg: number,
  childLengthsM: number[]
): { valid: boolean; remainingLengthM: number; childWeightsKg: number[]; error?: string } {
  if (childLengthsM.some((l) => l <= 0)) {
    return { valid: false, remainingLengthM: originalLengthM, childWeightsKg: [], error: 'All split lengths must be positive.' };
  }
  const totalSplit = childLengthsM.reduce((sum, l) => sum + l, 0);
  if (totalSplit > originalLengthM) {
    return {
      valid: false,
      remainingLengthM: roundPrecision(originalLengthM - totalSplit, 2),
      childWeightsKg: [],
      error: `Total split length (${totalSplit} m) exceeds roll length (${originalLengthM} m).`,
    };
  }
  const childWeightsKg = childLengthsM.map((l) =>
    originalLengthM > 0 ? roundPrecision((l / originalLengthM) * originalWeightKg, 2) : 0
  );
  return {
    valid: true,
    remainingLengthM: roundPrecision(originalLengthM - totalSplit, 2),
    childWeightsKg,
  };
}

/**
 * Configurable fabric grade assignment from defect score (illustrative four-point-style scoring).
 */
export function assignFabricGrade(
  defectScore: number,
  thresholds = { gradeA: 12, gradeB: 24, gradeC: 40 }
): 'Grade A' | 'Grade B' | 'Grade C' | 'Rejected' {
  if (defectScore <= thresholds.gradeA) return 'Grade A';
  if (defectScore <= thresholds.gradeB) return 'Grade B';
  if (defectScore <= thresholds.gradeC) return 'Grade C';
  return 'Rejected';
}

/**
 * Job work material reconciliation.
 */
export function calcJobWorkBalance(params: {
  issuedQty: number;
  returnedGoodQty: number;
  returnedRejectedQty: number;
  unusedReturnedQty: number;
  wasteQty: number;
}): { pendingWithVendor: number; variance: number; balanced: boolean } {
  const accounted =
    params.returnedGoodQty + params.returnedRejectedQty + params.unusedReturnedQty + params.wasteQty;
  const pendingWithVendor = Math.max(0, roundPrecision(params.issuedQty - accounted, 2));
  const variance = roundPrecision(params.issuedQty - accounted, 2);
  return { pendingWithVendor, variance, balanced: Math.abs(variance) < 0.01 };
}

/**
 * Invoice total calculation in integer paise.
 */
export function calcInvoiceTotalPaise(params: {
  quantity: number;
  unitRatePaise: number;
  discountPercent?: number;
  packingPaise?: number;
  freightPaise?: number;
  taxPercent?: number;
}): {
  lineTotalPaise: number;
  discountPaise: number;
  taxablePaise: number;
  taxPaise: number;
  grandTotalPaise: number;
} {
  const lineTotalPaise = Math.round(params.quantity * params.unitRatePaise);
  const discountPaise = Math.round(lineTotalPaise * ((params.discountPercent || 0) / 100));
  const taxablePaise =
    Math.max(0, lineTotalPaise - discountPaise) + (params.packingPaise || 0) + (params.freightPaise || 0);
  const taxPaise = Math.round(taxablePaise * ((params.taxPercent || 0) / 100));
  return {
    lineTotalPaise,
    discountPaise,
    taxablePaise,
    taxPaise,
    grandTotalPaise: taxablePaise + taxPaise,
  };
}

/**
 * Manufacturing cost per accepted good unit in integer paise.
 */
export function calcCostPerUnitPaise(totalCostPaise: number, acceptedGoodOutput: number): number | null {
  if (acceptedGoodOutput <= 0) return null;
  return Math.round(totalCostPaise / acceptedGoodOutput);
}

/**
 * Order profitability / gross contribution in integer paise.
 */
export function calcOrderContribution(params: {
  invoicedRevenuePaise: number;
  dispatchedCostPaise: number;
  packingCostPaise: number;
  freightCostPaise: number;
}): { contributionPaise: number; marginPercent: number } {
  const contributionPaise =
    params.invoicedRevenuePaise - params.dispatchedCostPaise - params.packingCostPaise - params.freightCostPaise;
  const marginPercent =
    params.invoicedRevenuePaise > 0
      ? roundPrecision((contributionPaise / params.invoicedRevenuePaise) * 100, 1)
      : 0;
  return { contributionPaise, marginPercent };
}
