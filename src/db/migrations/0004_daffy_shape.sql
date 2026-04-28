CREATE TABLE `products` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`materialsCost` real NOT NULL,
	`otherCost` real NOT NULL,
	`profit` real NOT NULL,
	`sellPrice` real NOT NULL,
	`materials` text
);
