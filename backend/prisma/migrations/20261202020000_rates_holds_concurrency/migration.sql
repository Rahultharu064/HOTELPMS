-- Rate Plans, Date-Specific Pricing, Occupancy Pricing, Stay Restrictions,
-- Cancellation Policies, Early/Late Fees, Temporary Holds & Concurrency Fields.

-- ── Extend room_types ────────────────────────────────────────────
ALTER TABLE `room_types`
  ADD COLUMN `baseAdults` INTEGER NOT NULL DEFAULT 2,
  ADD COLUMN `baseChildren` INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN `maxAdults` INTEGER NOT NULL DEFAULT 4,
  ADD COLUMN `maxChildren` INTEGER NOT NULL DEFAULT 2,
  ADD COLUMN `extraAdultCharge` DECIMAL(10, 2) NOT NULL DEFAULT 1000.00,
  ADD COLUMN `extraChildCharge` DECIMAL(10, 2) NOT NULL DEFAULT 500.00,
  ADD COLUMN `earlyCheckInFee` DECIMAL(10, 2) NOT NULL DEFAULT 1000.00,
  ADD COLUMN `lateCheckOutFee` DECIMAL(10, 2) NOT NULL DEFAULT 1000.00;

-- ── Cancellation policies ────────────────────────────────────────
CREATE TABLE `cancellation_policies` (
  `id` INTEGER NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(120) NOT NULL,
  `description` TEXT NULL,
  `isRefundable` BOOLEAN NOT NULL DEFAULT true,
  `freeCancelHours` INTEGER NOT NULL DEFAULT 24,
  `penaltyType` ENUM('percentage', 'first_night', 'fixed', 'full') NOT NULL DEFAULT 'first_night',
  `penaltyValue` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  `isDefault` BOOLEAN NOT NULL DEFAULT false,
  `isActive` BOOLEAN NOT NULL DEFAULT true,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  UNIQUE INDEX `cancellation_policies_name_key`(`name`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- ── Rate plans ───────────────────────────────────────────────────
CREATE TABLE `rate_plans` (
  `id` INTEGER NOT NULL AUTO_INCREMENT,
  `code` VARCHAR(40) NOT NULL,
  `name` VARCHAR(120) NOT NULL,
  `description` TEXT NULL,
  `roomTypeId` INTEGER NULL,
  `cancellationPolicyId` INTEGER NULL,
  `mealPlan` ENUM('room_only', 'breakfast', 'half_board', 'full_board') NOT NULL DEFAULT 'room_only',
  `priceAdjustmentType` ENUM('percentage', 'fixed_delta', 'fixed_rate') NOT NULL DEFAULT 'percentage',
  `priceAdjustmentValue` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  `baseAdults` INTEGER NOT NULL DEFAULT 2,
  `baseChildren` INTEGER NOT NULL DEFAULT 0,
  `extraAdultCharge` DECIMAL(10, 2) NULL,
  `extraChildCharge` DECIMAL(10, 2) NULL,
  `minStayNights` INTEGER NOT NULL DEFAULT 1,
  `maxStayNights` INTEGER NULL,
  `earlyCheckInFee` DECIMAL(10, 2) NULL,
  `lateCheckOutFee` DECIMAL(10, 2) NULL,
  `isPublic` BOOLEAN NOT NULL DEFAULT true,
  `isDefault` BOOLEAN NOT NULL DEFAULT false,
  `isActive` BOOLEAN NOT NULL DEFAULT true,
  `validFrom` DATE NULL,
  `validTo` DATE NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  UNIQUE INDEX `rate_plans_code_key`(`code`),
  INDEX `rate_plans_roomTypeId_idx`(`roomTypeId`),
  INDEX `rate_plans_isActive_idx`(`isActive`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `rate_plans`
  ADD CONSTRAINT `rate_plans_roomTypeId_fkey`
  FOREIGN KEY (`roomTypeId`) REFERENCES `room_types`(`id`)
  ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `rate_plans_cancellationPolicyId_fkey`
  FOREIGN KEY (`cancellationPolicyId`) REFERENCES `cancellation_policies`(`id`)
  ON DELETE SET NULL ON UPDATE CASCADE;

-- ── Date-specific pricing & stay restrictions ────────────────────
CREATE TABLE `date_rate_overrides` (
  `id` INTEGER NOT NULL AUTO_INCREMENT,
  `roomTypeId` INTEGER NOT NULL,
  `ratePlanId` INTEGER NULL,
  `date` DATE NOT NULL,
  `price` DECIMAL(10, 2) NULL,
  `extraAdultCharge` DECIMAL(10, 2) NULL,
  `extraChildCharge` DECIMAL(10, 2) NULL,
  `minStayNights` INTEGER NULL,
  `maxStayNights` INTEGER NULL,
  `isClosed` BOOLEAN NOT NULL DEFAULT false,
  `note` VARCHAR(255) NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  INDEX `date_rate_overrides_roomTypeId_date_idx`(`roomTypeId`, `date`),
  INDEX `date_rate_overrides_ratePlanId_date_idx`(`ratePlanId`, `date`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `date_rate_overrides`
  ADD CONSTRAINT `date_rate_overrides_roomTypeId_fkey`
  FOREIGN KEY (`roomTypeId`) REFERENCES `room_types`(`id`)
  ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `date_rate_overrides_ratePlanId_fkey`
  FOREIGN KEY (`ratePlanId`) REFERENCES `rate_plans`(`id`)
  ON DELETE CASCADE ON UPDATE CASCADE;

-- ── Temporary checkout inventory holds ───────────────────────────
CREATE TABLE `inventory_holds` (
  `id` INTEGER NOT NULL AUTO_INCREMENT,
  `holdToken` VARCHAR(100) NOT NULL,
  `roomId` INTEGER NOT NULL,
  `ratePlanId` INTEGER NULL,
  `checkIn` DATETIME(3) NOT NULL,
  `checkOut` DATETIME(3) NOT NULL,
  `adults` INTEGER NOT NULL DEFAULT 1,
  `children` INTEGER NOT NULL DEFAULT 0,
  `sessionKey` VARCHAR(120) NULL,
  `guestEmail` VARCHAR(255) NULL,
  `quotedTotal` DECIMAL(10, 2) NOT NULL,
  `status` ENUM('active', 'converted', 'released', 'expired') NOT NULL DEFAULT 'active',
  `expiresAt` DATETIME(3) NOT NULL,
  `bookingId` INTEGER NULL,
  `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `updatedAt` DATETIME(3) NOT NULL,
  UNIQUE INDEX `inventory_holds_holdToken_key`(`holdToken`),
  INDEX `inventory_holds_roomId_status_expiresAt_idx`(`roomId`, `status`, `expiresAt`),
  INDEX `inventory_holds_checkIn_checkOut_idx`(`checkIn`, `checkOut`),
  INDEX `inventory_holds_expiresAt_idx`(`expiresAt`),
  PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `inventory_holds`
  ADD CONSTRAINT `inventory_holds_roomId_fkey`
  FOREIGN KEY (`roomId`) REFERENCES `rooms`(`id`)
  ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `inventory_holds_ratePlanId_fkey`
  FOREIGN KEY (`ratePlanId`) REFERENCES `rate_plans`(`id`)
  ON DELETE SET NULL ON UPDATE CASCADE;

-- ── Extend bookings ──────────────────────────────────────────────
ALTER TABLE `bookings`
  ADD COLUMN `idempotencyKey` VARCHAR(150) NULL,
  ADD COLUMN `upgradedFromRoomId` INTEGER NULL,
  ADD COLUMN `ratePlanId` INTEGER NULL,
  ADD COLUMN `cancellationPolicyId` INTEGER NULL,
  ADD COLUMN `holdToken` VARCHAR(100) NULL,
  ADD COLUMN `nights` INTEGER NOT NULL DEFAULT 1,
  ADD COLUMN `baseRoomTotal` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  ADD COLUMN `extraPersonCharge` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  ADD COLUMN `earlyCheckInRequested` BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN `earlyCheckInFee` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  ADD COLUMN `lateCheckOutRequested` BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN `lateCheckOutFee` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  ADD COLUMN `serviceChargeAmount` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  ADD COLUMN `taxAmount` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  ADD COLUMN `pricingBreakdown` JSON NULL,
  ADD COLUMN `cancellationPenalty` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  ADD COLUMN `cancelledAt` DATETIME(3) NULL,
  ADD COLUMN `cancellationReason` VARCHAR(500) NULL;

CREATE UNIQUE INDEX `bookings_idempotencyKey_key` ON `bookings`(`idempotencyKey`);
CREATE INDEX `bookings_ratePlanId_idx` ON `bookings`(`ratePlanId`);

ALTER TABLE `bookings`
  ADD CONSTRAINT `bookings_ratePlanId_fkey`
  FOREIGN KEY (`ratePlanId`) REFERENCES `rate_plans`(`id`)
  ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `bookings_cancellationPolicyId_fkey`
  FOREIGN KEY (`cancellationPolicyId`) REFERENCES `cancellation_policies`(`id`)
  ON DELETE SET NULL ON UPDATE CASCADE;

-- ── Seed default cancellation policies ───────────────────────────
INSERT INTO `cancellation_policies`
  (`name`, `description`, `isRefundable`, `freeCancelHours`, `penaltyType`, `penaltyValue`, `isDefault`, `isActive`, `createdAt`, `updatedAt`)
VALUES
  ('Flexible (24h free)', 'Free cancellation up to 24 hours before check-in. Late cancellation incurs first night charge.', true, 24, 'first_night', 0.00, true, true, NOW(3), NOW(3)),
  ('Moderate (48h)', 'Free cancellation up to 48 hours before check-in. 50% penalty thereafter.', true, 48, 'percentage', 50.00, false, true, NOW(3), NOW(3)),
  ('Non-Refundable', 'Discounted rate with 100% penalty upon cancellation.', false, 0, 'full', 100.00, false, true, NOW(3), NOW(3));

-- ── Seed default rate plans ──────────────────────────────────────
INSERT INTO `rate_plans`
  (`code`, `name`, `description`, `cancellationPolicyId`, `mealPlan`, `priceAdjustmentType`, `priceAdjustmentValue`, `baseAdults`, `baseChildren`, `minStayNights`, `isPublic`, `isDefault`, `isActive`, `createdAt`, `updatedAt`)
SELECT
  'FLEX', 'Standard Flexible', 'Best available room-only rate with flexible 24-hour cancellation.',
  (SELECT `id` FROM `cancellation_policies` WHERE `name` = 'Flexible (24h free)' LIMIT 1),
  'room_only', 'percentage', 0.00, 2, 0, 1, true, true, true, NOW(3), NOW(3)
UNION ALL
SELECT
  'BB', 'Bed & Breakfast', 'Includes daily breakfast for included occupancy.',
  (SELECT `id` FROM `cancellation_policies` WHERE `name` = 'Flexible (24h free)' LIMIT 1),
  'breakfast', 'fixed_delta', 800.00, 2, 0, 1, true, false, true, NOW(3), NOW(3)
UNION ALL
SELECT
  'NONREF', 'Advance Saver (Non-Refundable)', 'Save 15% with non-refundable payment at booking.',
  (SELECT `id` FROM `cancellation_policies` WHERE `name` = 'Non-Refundable' LIMIT 1),
  'room_only', 'percentage', -15.00, 2, 0, 1, true, false, true, NOW(3), NOW(3);
