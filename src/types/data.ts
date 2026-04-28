import { Material } from '../db/schema.ts';

export type MaterialConfig = {
  material: Material;
  quantity: number;
  cost: number;
};
