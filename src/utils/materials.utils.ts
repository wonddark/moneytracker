import { db } from '../db';
import { Material, materialsTable, Unit, unitTable } from '../db/schema';
import { eq } from 'drizzle-orm';
import { Dispatch, SetStateAction } from 'react';

export type DataState = {
  data: Material[];
  requirements: { id: string; unit: Unit; quantity: number }[];
  loading: boolean;
};

export const buildRequirements = (
  keys: string[],
  referenceObj: { [k: string]: { unit: string; quantity: number } },
  callback: Dispatch<SetStateAction<DataState>>,
) => {
  (async () => {
    const unitItems = keys.map(item =>
      db
        .select()
        .from(unitTable)
        .where(eq(unitTable.id, referenceObj[item].unit)),
    );
    const result = await Promise.allSettled(unitItems);
    const units = result
      .filter(item => item.status === 'fulfilled')
      .map(item => item.value[0]);
    callback(prevState => ({
      ...prevState,
      requirements: keys.map(item => ({
        id: item,
        quantity: referenceObj[item].quantity,
        unit: units.find(token => token.id === referenceObj[item].unit)!,
      })),
    }));
  })();
};

export const getData = async (
  callback: Dispatch<SetStateAction<DataState>>,
) => {
  try {
    callback(prevState => ({ ...prevState, loading: true }));
    const materials = await db.select().from(materialsTable);
    const promises = materials.map(async item => {
      const unit = await db
        .select()
        .from(unitTable)
        .where(eq(unitTable.id, item.unit));

      return { ...item, unit: unit[0]?.representation };
    });
    const res = await Promise.all(promises);
    callback(prevState => ({ ...prevState, data: res }));
  } catch (e) {
    console.error(e);
  } finally {
    callback(prevState => ({ ...prevState, loading: false }));
  }
};
