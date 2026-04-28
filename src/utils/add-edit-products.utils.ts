import { db } from '../db';
import { eq } from 'drizzle-orm';
import { Material, materialsTable, Unit, unitTable } from '../db/schema.ts';

export type RequirementsList = { id: string; unit: string; quantity: number }[];
export type RequirementsState = {
  material: Material;
  unit: Unit;
  quantity: number;
}[];

export const buildRequirements = async (
  requiredMaterials: RequirementsList,
  callback: (value: RequirementsState) => void,
) => {
  try {
    const materials = requiredMaterials.map(item =>
      db.select().from(materialsTable).where(eq(materialsTable.id, item.id)),
    );
    const units = requiredMaterials.map(item =>
      db.select().from(unitTable).where(eq(unitTable.id, item.unit)),
    );
    const materialsResult = await Promise.allSettled(materials);
    const unitsResult = await Promise.allSettled(units);

    const finalResult = requiredMaterials.map(requirement => ({
      material: materialsResult
        .filter(promise => promise.status === 'fulfilled')
        .map(promiseFulfilled =>
          promiseFulfilled.value.find(
            promiseValue => promiseValue.id === requirement.id,
          ),
        )
        .filter(material => material !== undefined)[0],
      unit: unitsResult
        .filter(promise => promise.status === 'fulfilled')
        .map(promiseFulfilled =>
          promiseFulfilled.value.find(
            promiseValue => promiseValue.id === requirement.unit,
          ),
        )
        .filter(unit => unit !== undefined)[0],
      quantity: requirement.quantity,
    }));
    callback(finalResult);
  } catch (e) {}
};

export const getTotalCost = (requirementsCost: number, otherCosts: number) => {
  return requirementsCost + otherCosts / (100 * requirementsCost);
};

export const getRecommendedPrice = (
  requirementsCost: number,
  otherCosts: number,
  desiredProfit: number,
  vat: number,
  vatExcluded: boolean,
) => {
  const totalCost = getTotalCost(requirementsCost, otherCosts);
  const estimatedPrice = totalCost / (1 - desiredProfit / 100);
  if (vatExcluded) {
    return estimatedPrice;
  }
  const vatValue = estimatedPrice * (vat / 100);
  return estimatedPrice + vatValue;
};

export const getProfitValue = (sellPrice: number, totalCost: number) => {
  return sellPrice - totalCost;
};
