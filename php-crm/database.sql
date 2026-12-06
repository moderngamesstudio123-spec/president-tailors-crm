-- Import this file in phpMyAdmin (MySQL)

CREATE TABLE IF NOT EXISTS `families` (
  `id` VARCHAR(32) NOT NULL,
  `serial_number` VARCHAR(50) NULL,
  `phone` VARCHAR(30) NOT NULL,
  `head_name` VARCHAR(120) NOT NULL,
  `address` VARCHAR(255) NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_families_phone` (`phone`),
  UNIQUE KEY `uq_families_serial` (`serial_number`),
  KEY `idx_families_head` (`head_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `members` (
  `id` VARCHAR(32) NOT NULL,
  `family_id` VARCHAR(32) NOT NULL,
  `name` VARCHAR(120) NOT NULL,
  `relation` VARCHAR(50) NOT NULL DEFAULT 'Self',
  `phone` VARCHAR(30) NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_members_family` (`family_id`),
  KEY `idx_members_name` (`name`),
  CONSTRAINT `fk_members_family` FOREIGN KEY (`family_id`) REFERENCES `families`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `measurements` (
  `id` VARCHAR(32) NOT NULL,
  `member_id` VARCHAR(32) NOT NULL,
  `garment_type` VARCHAR(30) NOT NULL,
  `label` VARCHAR(120) NULL,
  `data` LONGTEXT NOT NULL,
  `unit` VARCHAR(10) NOT NULL DEFAULT 'inch',
  `recorded_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_measurements_member` (`member_id`, `garment_type`, `recorded_at`),
  CONSTRAINT `fk_measurements_member` FOREIGN KEY (`member_id`) REFERENCES `members`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `notes` (
  `id` VARCHAR(32) NOT NULL,
  `member_id` VARCHAR(32) NOT NULL,
  `text` TEXT NULL,
  `audio_url` VARCHAR(255) NULL,
  `audio_duration` INT NULL,
  `garment_tag` VARCHAR(30) NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_notes_member` (`member_id`, `created_at`),
  CONSTRAINT `fk_notes_member` FOREIGN KEY (`member_id`) REFERENCES `members`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS `orders` (
  `id` VARCHAR(32) NOT NULL,
  `bill_number` VARCHAR(50) NULL,
  `member_id` VARCHAR(32) NOT NULL,
  `garment_summary` VARCHAR(255) NOT NULL,
  `status` VARCHAR(30) NOT NULL DEFAULT 'PENDING',
  `total_amount` DECIMAL(10,2) NULL,
  `advance_paid` DECIMAL(10,2) NULL,
  `delivery_date` DATE NULL,
  `notes` TEXT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_orders_bill` (`bill_number`),
  KEY `idx_orders_status` (`status`, `delivery_date`),
  KEY `idx_orders_member` (`member_id`, `created_at`),
  CONSTRAINT `fk_orders_member` FOREIGN KEY (`member_id`) REFERENCES `members`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
