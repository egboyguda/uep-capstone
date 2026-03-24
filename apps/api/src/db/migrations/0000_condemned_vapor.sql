CREATE TABLE `grades` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`student_id` int NOT NULL,
	`subject_id` int NOT NULL,
	`instructor_id` int NOT NULL,
	`grade_value` varchar(10) NOT NULL,
	`status` enum('submitted','approved','rejected') DEFAULT 'submitted',
	`submitted_at` timestamp DEFAULT (now()),
	`approved_at` timestamp,
	CONSTRAINT `grades_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `prospectus` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`program_name` varchar(255) NOT NULL,
	`subject_id` int NOT NULL,
	CONSTRAINT `prospectus_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `self_assessments` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`student_id` int NOT NULL,
	`remarks` varchar(1024),
	`created_at` timestamp DEFAULT (now()),
	CONSTRAINT `self_assessments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `student_subjects` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`student_id` int NOT NULL,
	`subject_id` int NOT NULL,
	`status` enum('added','removed','force_added') DEFAULT 'added',
	CONSTRAINT `student_subjects_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `students` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`user_id` int NOT NULL,
	`student_number` varchar(50) NOT NULL,
	`first_name` varchar(255) NOT NULL,
	`last_name` varchar(255) NOT NULL,
	`program` varchar(255) NOT NULL,
	CONSTRAINT `students_id` PRIMARY KEY(`id`),
	CONSTRAINT `students_student_number_unique` UNIQUE(`student_number`)
);
--> statement-breakpoint
CREATE TABLE `subjects` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`course_code` varchar(50) NOT NULL,
	`name` varchar(255) NOT NULL,
	`is_proposed` boolean DEFAULT false,
	CONSTRAINT `subjects_id` PRIMARY KEY(`id`),
	CONSTRAINT `subjects_course_code_unique` UNIQUE(`course_code`)
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` serial AUTO_INCREMENT NOT NULL,
	`username` varchar(255) NOT NULL,
	`password_hash` varchar(255) NOT NULL,
	`role` enum('instructor','coordinator','vice_dean','dean','vpaa','registrar','student') NOT NULL,
	`login_attempts` int DEFAULT 0,
	`locked_until` timestamp,
	`created_at` timestamp DEFAULT (now()),
	`updated_at` timestamp DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `users_id` PRIMARY KEY(`id`),
	CONSTRAINT `users_username_unique` UNIQUE(`username`)
);
--> statement-breakpoint
ALTER TABLE `grades` ADD CONSTRAINT `grades_student_id_students_id_fk` FOREIGN KEY (`student_id`) REFERENCES `students`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `grades` ADD CONSTRAINT `grades_subject_id_subjects_id_fk` FOREIGN KEY (`subject_id`) REFERENCES `subjects`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `grades` ADD CONSTRAINT `grades_instructor_id_users_id_fk` FOREIGN KEY (`instructor_id`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `prospectus` ADD CONSTRAINT `prospectus_subject_id_subjects_id_fk` FOREIGN KEY (`subject_id`) REFERENCES `subjects`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `self_assessments` ADD CONSTRAINT `self_assessments_student_id_students_id_fk` FOREIGN KEY (`student_id`) REFERENCES `students`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `student_subjects` ADD CONSTRAINT `student_subjects_student_id_students_id_fk` FOREIGN KEY (`student_id`) REFERENCES `students`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `student_subjects` ADD CONSTRAINT `student_subjects_subject_id_subjects_id_fk` FOREIGN KEY (`subject_id`) REFERENCES `subjects`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `students` ADD CONSTRAINT `students_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;