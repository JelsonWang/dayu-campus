CREATE TABLE `active` (
	`ticket` text PRIMARY KEY NOT NULL,
	`since` integer NOT NULL,
	`seen` integer NOT NULL,
	`seq` integer NOT NULL,
	`done` integer DEFAULT 0 NOT NULL,
	`buckets` text DEFAULT '{}' NOT NULL
);
--> statement-breakpoint
CREATE INDEX `active_seen` ON `active` (`seen`);--> statement-breakpoint
CREATE TABLE `gates` (
	`hour` integer PRIMARY KEY NOT NULL,
	`entries` integer DEFAULT 0 NOT NULL,
	`exits` integer DEFAULT 0 NOT NULL,
	`seconds` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE `marks` (
	`day` integer NOT NULL,
	`label` text NOT NULL,
	`n` integer NOT NULL,
	PRIMARY KEY(`day`, `label`)
);
