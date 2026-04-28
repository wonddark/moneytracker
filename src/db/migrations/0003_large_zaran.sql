CREATE TABLE `materials` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`price` real NOT NULL,
	`unit` text NOT NULL,
	`pkgSize` real NOT NULL,
	`minimalPrice` real NOT NULL,
	`brand` text
);
