CREATE TABLE `tarezo_workspaces` (
	`id` int AUTO_INCREMENT NOT NULL,
	`ownerOpenId` varchar(64) NOT NULL,
	`state` json NOT NULL,
	`revision` int unsigned NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `tarezo_workspaces_id` PRIMARY KEY(`id`),
	CONSTRAINT `tarezo_workspaces_ownerOpenId_unique` UNIQUE(`ownerOpenId`)
);
