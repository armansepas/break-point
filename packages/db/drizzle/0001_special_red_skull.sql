CREATE TABLE IF NOT EXISTS `adventure_marks` (
	`user_id` text NOT NULL,
	`mark` text NOT NULL,
	`earned_at` integer NOT NULL,
	PRIMARY KEY(`user_id`, `mark`),
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
