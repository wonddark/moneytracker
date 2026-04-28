import { real, sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

export const categoriesTable = sqliteTable('categories', {
  id: text().primaryKey(),
  title: text().notNull(),
  description: text().default(''),
});

export type CategoryPayload = typeof categoriesTable.$inferInsert;
export type Category = typeof categoriesTable.$inferSelect;

export const transactionsTable = sqliteTable('transactions', {
  id: text().primaryKey(),
  title: text().notNull(),
  amount: real().notNull(),
  date: text().notNull(),
  type: text({ enum: ['INCOME', 'EXPENSE'] }).notNull(),
  createdAt: text('created_at')
    .notNull()
    .default(sql`(current_timestamp)`),
  updatedAt: text('updated_at')
    .notNull()
    .default(sql`(current_timestamp)`),
  notes: text().notNull().default(''),
  category: text()
    .notNull()
    .references(() => categoriesTable.id),
});

export type TransactionPayload = typeof transactionsTable.$inferInsert;
export type Transaction = typeof transactionsTable.$inferSelect;

export const materialsTable = sqliteTable('materials', {
  id: text().primaryKey(),
  name: text().notNull(),
  price: real().notNull(),
  unit: text().notNull(),
  pkgSize: real().notNull(),
  minimalPrice: real().notNull(),
  brand: text(),
});

export type MaterialPayload = typeof materialsTable.$inferInsert;
export type Material = typeof materialsTable.$inferSelect;

export const productsTable = sqliteTable('products', {
  id: text().primaryKey(),
  title: text().notNull(),
  materialsCost: real().notNull(),
  otherCost: real().notNull(),
  profit: real().notNull(),
  sellPrice: real().notNull(),
  vatExcluded: integer({ mode: 'boolean' }).notNull().default(true),
  vat: real().notNull().default(5),
  materials: text({ mode: 'json' }).$type<
    {
      id: string;
      quantity: number;
      unit: string;
    }[]
  >(),
});

export type Product = typeof productsTable.$inferSelect;
export type ProductPayload = typeof productsTable.$inferInsert;

export const unitTable = sqliteTable('units', {
  id: text().primaryKey(),
  title: text({ mode: 'json' }).$type<{ [k: string]: string }>().notNull(),
  toMinimum: real().notNull(),
  representation: text().notNull().unique(),
});

export type Unit = typeof unitTable.$inferSelect;
