ALTER TABLE `products` ADD `vatExcluded` integer DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE `products` ADD `vat` real DEFAULT 5 NOT NULL;