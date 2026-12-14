ALTER TABLE `location` ADD `status` text DEFAULT 'visited' NOT NULL;--> statement-breakpoint
ALTER TABLE `location` ADD `cover_image_id` integer REFERENCES locationLogImage(id) ON DELETE set null;--> statement-breakpoint
ALTER TABLE `locationLog` ADD `rating` integer;