CREATE TABLE `tarezo_security` (
	`ownerOpenId` varchar(64) NOT NULL,
	`enabled` boolean NOT NULL DEFAULT false,
	`activeSecretCipher` text,
	`pendingSecretCipher` text,
	`pendingExpiresAt` timestamp,
	`securityVersion` varchar(36) NOT NULL,
	`lastUsedStep` bigint NOT NULL DEFAULT -1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `tarezo_security_ownerOpenId` PRIMARY KEY(`ownerOpenId`)
);
