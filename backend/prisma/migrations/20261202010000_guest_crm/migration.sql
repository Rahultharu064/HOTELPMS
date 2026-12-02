-- Guest CRM & Marketing
-- Extends guests with CRM fields and adds corporate profiles, preferences,
-- tags, segments, campaigns, communications, journey steps and review requests.

-- ── Extend guests ────────────────────────────────────────────────
ALTER TABLE `guests`
  ADD COLUMN `dateOfBirth` DATE NULL,
  ADD COLUMN `anniversaryDate` DATE NULL,
  ADD COLUMN `vipLevel` ENUM('none', 'silver', 'gold', 'platinum') NOT NULL DEFAULT 'none',
  ADD COLUMN `isCorporate` BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN `corporateId` INTEGER NULL,
  ADD COLUMN `preferencesNote` TEXT NULL,
  ADD COLUMN `internalNotes` TEXT NULL,
  ADD COLUMN `marketingOptIn` BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN `whatsappOptIn` BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN `consentSource` VARCHAR(100) NULL,
  ADD COLUMN `consentUpdatedAt` DATETIME(3) NULL;

CREATE INDEX `guests_vipLevel_idx` ON `guests`(`vipLevel`);
CREATE INDEX `guests_corporateId_idx` ON `guests`(`corporateId`);

-- ── Corporate profiles ───────────────────────────────────────────
CREATE TABLE `corporate_profiles` (
  `id` INTEGER NOT NULL AUTO_INCREMENT,
  `companyName` VARCHAR(150) NOT NULL,
  `contactPerson` VARCHAR(150) NULL,
  `email` VARCHAR(255) NULL,
  `phone` VARCHAR(20) NULL,
  `address` TEXT NULL,
  `taxId` VARCHAR(100) NULL,
  `negotiatedRate` DECIMAL(10, 2) NULL,
  `billingNotes` TEXT NULL,
  `isActive` BOOLEAN NOT NULL DEFAULT true,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  UNIQUE INDEX `corporate_profiles_companyName_key`(`companyName`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `guests`
  ADD CONSTRAINT `guests_corporateId_fkey`
  FOREIGN KEY (`corporateId`) REFERENCES `corporate_profiles`(`id`)
  ON DELETE SET NULL ON UPDATE CASCADE;

-- ── Guest preferences ────────────────────────────────────────────
CREATE TABLE `guest_preferences` (
  `id` INTEGER NOT NULL AUTO_INCREMENT,
  `guestId` INTEGER NOT NULL,
  `category` VARCHAR(50) NOT NULL,
  `value` VARCHAR(255) NOT NULL,
  `notes` TEXT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  INDEX `guest_preferences_guestId_idx`(`guestId`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `guest_preferences`
  ADD CONSTRAINT `guest_preferences_guestId_fkey`
  FOREIGN KEY (`guestId`) REFERENCES `guests`(`id`)
  ON DELETE CASCADE ON UPDATE CASCADE;

-- ── Guest tags ───────────────────────────────────────────────────
CREATE TABLE `guest_tags` (
  `id` INTEGER NOT NULL AUTO_INCREMENT,
  `guestId` INTEGER NOT NULL,
  `tag` VARCHAR(50) NOT NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  UNIQUE INDEX `guest_tags_guestId_tag_key`(`guestId`, `tag`),
  INDEX `guest_tags_tag_idx`(`tag`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `guest_tags`
  ADD CONSTRAINT `guest_tags_guestId_fkey`
  FOREIGN KEY (`guestId`) REFERENCES `guests`(`id`)
  ON DELETE CASCADE ON UPDATE CASCADE;

-- ── Guest segments ───────────────────────────────────────────────
CREATE TABLE `guest_segments` (
  `id` INTEGER NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(100) NOT NULL,
  `description` TEXT NULL,
  `rules` JSON NOT NULL,
  `isSystem` BOOLEAN NOT NULL DEFAULT false,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  UNIQUE INDEX `guest_segments_name_key`(`name`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- ── Campaigns ────────────────────────────────────────────────────
CREATE TABLE `campaigns` (
  `id` INTEGER NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(150) NOT NULL,
  `type` ENUM('promotional', 'birthday', 'anniversary', 'winback', 'review', 'custom') NOT NULL DEFAULT 'promotional',
  `channel` ENUM('email', 'whatsapp', 'sms') NOT NULL DEFAULT 'email',
  `segmentId` INTEGER NULL,
  `subject` VARCHAR(255) NULL,
  `content` TEXT NOT NULL,
  `templateName` VARCHAR(100) NULL,
  `templateLanguage` VARCHAR(10) NULL,
  `status` ENUM('draft', 'scheduled', 'running', 'completed', 'cancelled') NOT NULL DEFAULT 'draft',
  `scheduledAt` DATETIME(3) NULL,
  `recipientCount` INTEGER NOT NULL DEFAULT 0,
  `sentCount` INTEGER NOT NULL DEFAULT 0,
  `failedCount` INTEGER NOT NULL DEFAULT 0,
  `createdBy` VARCHAR(100) NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  INDEX `campaigns_status_idx`(`status`),
  INDEX `campaigns_segmentId_idx`(`segmentId`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `campaigns`
  ADD CONSTRAINT `campaigns_segmentId_fkey`
  FOREIGN KEY (`segmentId`) REFERENCES `guest_segments`(`id`)
  ON DELETE SET NULL ON UPDATE CASCADE;

-- ── Communication logs ───────────────────────────────────────────
CREATE TABLE `communication_logs` (
  `id` INTEGER NOT NULL AUTO_INCREMENT,
  `guestId` INTEGER NULL,
  `bookingId` INTEGER NULL,
  `campaignId` INTEGER NULL,
  `channel` ENUM('email', 'whatsapp', 'sms') NOT NULL,
  `direction` ENUM('outbound', 'inbound') NOT NULL DEFAULT 'outbound',
  `category` VARCHAR(50) NULL,
  `template` VARCHAR(100) NULL,
  `subject` VARCHAR(255) NULL,
  `body` TEXT NULL,
  `status` ENUM('queued', 'sent', 'failed', 'skipped') NOT NULL DEFAULT 'sent',
  `journeyStage` VARCHAR(50) NULL,
  `providerRef` VARCHAR(150) NULL,
  `errorMessage` VARCHAR(255) NULL,
  `sentBy` VARCHAR(100) NULL,
  `sentAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  UNIQUE INDEX `communication_logs_bookingId_journeyStage_key`(`bookingId`, `journeyStage`),
  INDEX `communication_logs_guestId_idx`(`guestId`),
  INDEX `communication_logs_campaignId_idx`(`campaignId`),
  INDEX `communication_logs_channel_idx`(`channel`),
  INDEX `communication_logs_sentAt_idx`(`sentAt`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `communication_logs`
  ADD CONSTRAINT `communication_logs_guestId_fkey`
  FOREIGN KEY (`guestId`) REFERENCES `guests`(`id`)
  ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `communication_logs_campaignId_fkey`
  FOREIGN KEY (`campaignId`) REFERENCES `campaigns`(`id`)
  ON DELETE SET NULL ON UPDATE CASCADE;

-- ── Journey steps ────────────────────────────────────────────────
CREATE TABLE `journey_steps` (
  `id` INTEGER NOT NULL AUTO_INCREMENT,
  `key` VARCHAR(50) NOT NULL,
  `name` VARCHAR(120) NOT NULL,
  `description` TEXT NULL,
  `channel` ENUM('email', 'whatsapp', 'sms') NOT NULL DEFAULT 'email',
  `anchor` ENUM('booking_confirmed', 'checkin', 'checkout') NOT NULL DEFAULT 'booking_confirmed',
  `offsetHours` INTEGER NOT NULL DEFAULT 0,
  `subject` VARCHAR(255) NULL,
  `content` TEXT NULL,
  `templateName` VARCHAR(100) NULL,
  `templateLanguage` VARCHAR(10) NULL,
  `isActive` BOOLEAN NOT NULL DEFAULT true,
  `sortOrder` INTEGER NOT NULL DEFAULT 0,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  UNIQUE INDEX `journey_steps_key_key`(`key`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- ── Review requests ──────────────────────────────────────────────
CREATE TABLE `review_requests` (
  `id` INTEGER NOT NULL AUTO_INCREMENT,
  `guestId` INTEGER NOT NULL,
  `bookingId` INTEGER NULL,
  `channel` ENUM('email', 'whatsapp', 'sms') NOT NULL DEFAULT 'email',
  `status` ENUM('sent', 'clicked', 'completed', 'expired') NOT NULL DEFAULT 'sent',
  `token` VARCHAR(100) NOT NULL,
  `rating` INTEGER NULL,
  `sentAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `respondedAt` DATETIME(3) NULL,
  UNIQUE INDEX `review_requests_bookingId_key`(`bookingId`),
  UNIQUE INDEX `review_requests_token_key`(`token`),
  INDEX `review_requests_guestId_idx`(`guestId`),
  INDEX `review_requests_status_idx`(`status`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `review_requests`
  ADD CONSTRAINT `review_requests_guestId_fkey`
  FOREIGN KEY (`guestId`) REFERENCES `guests`(`id`)
  ON DELETE CASCADE ON UPDATE CASCADE;

-- ── Seed: default journey steps ──────────────────────────────────
INSERT INTO `journey_steps`
  (`key`, `name`, `description`, `channel`, `anchor`, `offsetHours`, `subject`, `content`, `isActive`, `sortOrder`, `createdAt`, `updatedAt`)
VALUES
  ('booking_confirmed', 'Booking confirmed', 'Confirmation email as soon as the booking is made', 'email', 'booking_confirmed', 0,
    'Your booking is confirmed', 'Hi {{guestName}}, your booking {{bookingNumber}} is confirmed. Check-in {{checkIn}} — we look forward to welcoming you.', true, 1, NOW(3), NOW(3)),
  ('before_arrival', 'Before arrival', 'Arrival instructions 24 hours before check-in', 'email', 'checkin', -24,
    'Getting ready for your arrival', 'Hi {{guestName}}, we can''t wait to welcome you on {{checkIn}}. Here is everything you need for a smooth arrival.', true, 2, NOW(3), NOW(3)),
  ('arrival_day', 'Arrival day', 'Check-in information on the day of arrival', 'email', 'checkin', 0,
    'Your room is ready', 'Hi {{guestName}}, welcome! Check-in details for your stay are below. Reply if you need anything.', true, 3, NOW(3), NOW(3)),
  ('during_stay', 'During stay', 'A friendly guest satisfaction check-in during the stay', 'email', 'checkin', 24,
    'How is your stay so far?', 'Hi {{guestName}}, we hope you are enjoying your stay. Let us know if there is anything we can do to make it even better.', true, 4, NOW(3), NOW(3)),
  ('before_checkout', 'Before checkout', 'Checkout reminder the day before departure', 'email', 'checkout', -12,
    'Checkout reminder', 'Hi {{guestName}}, just a reminder that checkout is on {{checkOut}}. Let us know if we can help with anything.', true, 5, NOW(3), NOW(3)),
  ('after_checkout', 'After checkout', 'Review request shortly after checkout', 'email', 'checkout', 2,
    'How did we do?', 'Hi {{guestName}}, thank you for staying with us. We would love to hear about your experience — it only takes a minute.', true, 6, NOW(3), NOW(3)),
  ('return_guest', '30 days later', 'Return-guest promotion one month after checkout', 'email', 'checkout', 720,
    'We would love to host you again', 'Hi {{guestName}}, it has been a month since your last stay. Here is a special offer for your next visit.', true, 7, NOW(3), NOW(3));

-- ── Seed: system segments ────────────────────────────────────────
INSERT INTO `guest_segments` (`name`, `description`, `rules`, `isSystem`, `createdAt`, `updatedAt`)
VALUES
  ('New guests', 'Guests with one or no completed stays', '[{"field":"totalBookings","op":"lte","value":1}]', true, NOW(3), NOW(3)),
  ('Repeat guests', 'Guests who have stayed more than once', '[{"field":"totalBookings","op":"gte","value":2}]', true, NOW(3), NOW(3)),
  ('VIP guests', 'Silver, gold and platinum guests', '[{"field":"vipLevel","op":"in","value":["silver","gold","platinum"]}]', true, NOW(3), NOW(3)),
  ('High spenders', 'Guests who have spent Rs. 50,000 or more', '[{"field":"totalSpent","op":"gte","value":50000}]', true, NOW(3), NOW(3)),
  ('Inactive guests', 'No stay in the last 6 months', '[{"field":"daysSinceLastStay","op":"gte","value":180}]', true, NOW(3), NOW(3));
