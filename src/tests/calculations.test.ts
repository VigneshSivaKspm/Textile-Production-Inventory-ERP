import { describe, it, expect } from 'vitest';
import {
  convertWeight,
  convertLength,
  convertPackagesToKg,
  estimateFabricWeightKg,
  calcBomGrossRequirement,
  calcMrpShortage,
  calcAvailableStock,
  calcCapacityHours,
  hasScheduleOverlap,
  calcYieldPercent,
  calcIllustrativeOEE,
  calcRollSplit,
  assignFabricGrade,
  calcJobWorkBalance,
  calcInvoiceTotalPaise,
  calcCostPerUnitPaise,
  calcOrderContribution,
} from '@/domain/calculations';

describe('LEO Textile ERP — Domain Calculations', () => {
  it('converts compatible weight and length units accurately', () => {
    expect(convertWeight(1, 'kg', 'g')).toBe(1000);
    expect(convertWeight(2.5, 't', 'kg')).toBe(2500);
    expect(convertLength(1, 'm', 'cm')).toBe(100);
    expect(convertLength(10, 'yd', 'm')).toBeCloseTo(9.144, 3);
  });

  it('converts product-specific cone packages to kg and rejects invalid weights', () => {
    expect(convertPackagesToKg(100, 1.89)).toBe(189);
    expect(() => convertPackagesToKg(10, 0)).toThrow();
  });

  it('estimates theoretical fabric weight in kg from length, width cm, and GSM', () => {
    // 100 m × 1.50 m × 200 GSM / 1000 = 30 kg
    expect(estimateFabricWeightKg(100, 150, 200)).toBe(30);
    expect(estimateFabricWeightKg(0, 150, 200)).toBe(0);
  });

  it('calculates BOM gross requirement without double counting allowance', () => {
    const res = calcBomGrossRequirement(2000, 1000, 100, 5);
    expect(res.netQty).toBe(200);
    expect(res.allowanceQty).toBe(10);
    expect(res.grossQty).toBe(210);
  });

  it('calculates MRP net shortage excluding reserved stock and respecting safety buffer', () => {
    const res = calcMrpShortage({
      grossRequirement: 1000,
      eligibleAvailableStock: 600,
      reservedQty: 200,
      expectedReceipts: 300,
      safetyStock: 100,
    });
    // Effective supply = (600 - 200) + 300 = 700
    expect(res.projectedAvailable).toBe(-300);
    expect(res.netShortage).toBe(400);
    expect(res.suggestedOrderQty).toBe(400);
  });

  it('prevents negative available stock', () => {
    expect(calcAvailableStock(500, 300, 100)).toBe(100);
    expect(calcAvailableStock(100, 150, 50)).toBe(0);
  });

  it('calculates capacity hours including setup time separately', () => {
    const res = calcCapacityHours(400, 40, 30);
    expect(res.runHours).toBe(10);
    expect(res.setupHours).toBe(0.5);
    expect(res.totalHours).toBe(10.5);
  });

  it('detects overlapping machine schedules accurately', () => {
    expect(hasScheduleOverlap('2026-12-01', '2026-12-05', '2026-12-04', '2026-12-08')).toBe(true);
    expect(hasScheduleOverlap('2026-12-01', '2026-12-03', '2026-12-03', '2026-12-06')).toBe(false);
  });

  it('calculates yield percentage and handles zero denominators safely', () => {
    expect(calcYieldPercent(920, 1000)).toBe(92);
    expect(calcYieldPercent(100, 0)).toBeNull();
  });

  it('calculates illustrative OEE safely', () => {
    const oee = calcIllustrativeOEE({
      plannedProductionMinutes: 480,
      runningMinutes: 432, // 90%
      actualOutput: 360,
      referenceRatePerHour: 50, // theoretical = 7.2 * 50 = 360 (100%)
      goodOutput: 342, // 95%
    });
    expect(oee?.availability).toBe(90);
    expect(oee?.performance).toBe(100);
    expect(oee?.quality).toBe(95);
    expect(oee?.oee).toBe(85.5);
    expect(
      calcIllustrativeOEE({
        plannedProductionMinutes: 0,
        runningMinutes: 0,
        actualOutput: 0,
        referenceRatePerHour: 0,
        goodOutput: 0,
      })
    ).toBeNull();
  });

  it('reconciles fabric roll splitting and blocks over-splitting', () => {
    const ok = calcRollSplit(100, 30, [40, 25]);
    expect(ok.valid).toBe(true);
    expect(ok.remainingLengthM).toBe(35);
    expect(ok.childWeightsKg).toEqual([12, 7.5]);

    const bad = calcRollSplit(50, 15, [60]);
    expect(bad.valid).toBe(false);
  });

  it('assigns configurable fabric grades from defect scores', () => {
    expect(assignFabricGrade(8)).toBe('Grade A');
    expect(assignFabricGrade(18)).toBe('Grade B');
    expect(assignFabricGrade(32)).toBe('Grade C');
    expect(assignFabricGrade(45)).toBe('Rejected');
  });

  it('reconciles outsourced job work material balances', () => {
    const res = calcJobWorkBalance({
      issuedQty: 1000,
      returnedGoodQty: 940,
      returnedRejectedQty: 10,
      unusedReturnedQty: 20,
      wasteQty: 30,
    });
    expect(res.balanced).toBe(true);
    expect(res.pendingWithVendor).toBe(0);
  });

  it('calculates invoice totals in integer paise with discount, packing, freight, and tax', () => {
    const inv = calcInvoiceTotalPaise({
      quantity: 1000,
      unitRatePaise: 15000, // ₹150
      discountPercent: 10,
      packingPaise: 500000, // ₹5,000
      freightPaise: 1000000, // ₹10,000
      taxPercent: 5,
    });
    // line = ₹1,50,000 - 10% = ₹1,35,000 + ₹15,000 = ₹1,50,000 + 5% = ₹1,57,500
    expect(inv.grandTotalPaise).toBe(15750000);
  });

  it('calculates cost per unit and order profitability cleanly', () => {
    expect(calcCostPerUnitPaise(1000000, 1000)).toBe(1000);
    expect(calcCostPerUnitPaise(1000000, 0)).toBeNull();
    const contrib = calcOrderContribution({
      invoicedRevenuePaise: 10000000,
      dispatchedCostPaise: 7000000,
      packingCostPaise: 200000,
      freightCostPaise: 300000,
    });
    expect(contrib.contributionPaise).toBe(2500000);
    expect(contrib.marginPercent).toBe(25);
  });
});
