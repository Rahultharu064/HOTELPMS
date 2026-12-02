-- ─────────────────────────────────────────────────────────────
-- Financial / Accounting
-- ─────────────────────────────────────────────────────────────

-- AlterTable: payments (money model + reliability fields)
ALTER TABLE `payments`
  ADD COLUMN `refundedAmount` DECIMAL(10, 2) NOT NULL DEFAULT 0,
  ADD COLUMN `currency` VARCHAR(3) NOT NULL DEFAULT 'NPR',
  ADD COLUMN `kind` ENUM('payment', 'deposit', 'refund', 'adjustment') NOT NULL DEFAULT 'payment',
  ADD COLUMN `reference` VARCHAR(100) NULL,
  ADD COLUMN `idempotencyKey` VARCHAR(150) NULL,
  ADD COLUMN `provider` VARCHAR(50) NULL,
  ADD COLUMN `paidAt` DATETIME(3) NULL,
  ADD COLUMN `verifiedAt` DATETIME(3) NULL,
  ADD COLUMN `failureReason` VARCHAR(255) NULL,
  ADD COLUMN `retryCount` INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN `notes` TEXT NULL,
  ADD COLUMN `createdBy` VARCHAR(100) NULL,
  ADD COLUMN `updatedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3);

CREATE UNIQUE INDEX `payments_reference_key` ON `payments`(`reference`);
CREATE UNIQUE INDEX `payments_idempotencyKey_key` ON `payments`(`idempotencyKey`);
CREATE INDEX `payments_kind_idx` ON `payments`(`kind`);
CREATE INDEX `payments_paidAt_idx` ON `payments`(`paidAt`);

-- CreateTable: payment_transactions
CREATE TABLE `payment_transactions` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `paymentId` INTEGER NULL,
    `bookingId` INTEGER NULL,
    `serviceOrderId` INTEGER NULL,
    `reference` VARCHAR(100) NOT NULL,
    `idempotencyKey` VARCHAR(150) NULL,
    `provider` VARCHAR(50) NOT NULL,
    `method` ENUM('cash', 'esewa', 'khalti') NOT NULL,
    `amount` DECIMAL(10, 2) NOT NULL,
    `currency` VARCHAR(3) NOT NULL DEFAULT 'NPR',
    `status` ENUM('initiated', 'pending', 'success', 'failed', 'expired') NOT NULL DEFAULT 'initiated',
    `attempt` INTEGER NOT NULL DEFAULT 1,
    `requestPayload` JSON NULL,
    `responsePayload` JSON NULL,
    `errorMessage` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `payment_transactions_reference_key`(`reference`),
    UNIQUE INDEX `payment_transactions_idempotencyKey_key`(`idempotencyKey`),
    INDEX `payment_transactions_paymentId_idx`(`paymentId`),
    INDEX `payment_transactions_bookingId_idx`(`bookingId`),
    INDEX `payment_transactions_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable: refunds
CREATE TABLE `refunds` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `paymentId` INTEGER NOT NULL,
    `bookingId` INTEGER NULL,
    `amount` DECIMAL(10, 2) NOT NULL,
    `currency` VARCHAR(3) NOT NULL DEFAULT 'NPR',
    `method` ENUM('cash', 'esewa', 'khalti') NOT NULL DEFAULT 'cash',
    `status` ENUM('requested', 'processing', 'completed', 'failed') NOT NULL DEFAULT 'completed',
    `reference` VARCHAR(100) NOT NULL,
    `reason` TEXT NULL,
    `notes` TEXT NULL,
    `processedBy` VARCHAR(100) NULL,
    `processedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `refunds_reference_key`(`reference`),
    INDEX `refunds_paymentId_idx`(`paymentId`),
    INDEX `refunds_bookingId_idx`(`bookingId`),
    INDEX `refunds_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable: deposits
CREATE TABLE `deposits` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `bookingId` INTEGER NULL,
    `guestId` INTEGER NULL,
    `amount` DECIMAL(10, 2) NOT NULL,
    `currency` VARCHAR(3) NOT NULL DEFAULT 'NPR',
    `method` ENUM('cash', 'esewa', 'khalti') NOT NULL DEFAULT 'cash',
    `status` ENUM('held', 'applied', 'refunded', 'forfeited') NOT NULL DEFAULT 'held',
    `reference` VARCHAR(100) NOT NULL,
    `notes` TEXT NULL,
    `receivedBy` VARCHAR(100) NULL,
    `receivedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `appliedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `deposits_reference_key`(`reference`),
    INDEX `deposits_bookingId_idx`(`bookingId`),
    INDEX `deposits_guestId_idx`(`guestId`),
    INDEX `deposits_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable: tax_rates
CREATE TABLE `tax_rates` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(100) NOT NULL,
    `rate` DECIMAL(6, 2) NOT NULL,
    `type` ENUM('percentage', 'fixed') NOT NULL DEFAULT 'percentage',
    `appliesTo` ENUM('room', 'service', 'all') NOT NULL DEFAULT 'all',
    `isDefault` BOOLEAN NOT NULL DEFAULT false,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `tax_rates_isActive_idx`(`isActive`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable: invoice_sequences
CREATE TABLE `invoice_sequences` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(50) NOT NULL,
    `prefix` VARCHAR(20) NOT NULL,
    `year` INTEGER NOT NULL,
    `currentValue` INTEGER NOT NULL DEFAULT 0,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `invoice_sequences_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable: invoices
CREATE TABLE `invoices` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `invoiceNumber` VARCHAR(50) NOT NULL,
    `bookingId` INTEGER NULL,
    `guestId` INTEGER NULL,
    `subtotal` DECIMAL(10, 2) NOT NULL DEFAULT 0,
    `discountAmount` DECIMAL(10, 2) NOT NULL DEFAULT 0,
    `taxAmount` DECIMAL(10, 2) NOT NULL DEFAULT 0,
    `total` DECIMAL(10, 2) NOT NULL DEFAULT 0,
    `amountPaid` DECIMAL(10, 2) NOT NULL DEFAULT 0,
    `balance` DECIMAL(10, 2) NOT NULL DEFAULT 0,
    `currency` VARCHAR(3) NOT NULL DEFAULT 'NPR',
    `status` ENUM('draft', 'issued', 'partially_paid', 'paid', 'cancelled') NOT NULL DEFAULT 'issued',
    `lineItems` JSON NULL,
    `notes` TEXT NULL,
    `issuedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `dueDate` DATETIME(3) NULL,
    `createdBy` VARCHAR(100) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `invoices_invoiceNumber_key`(`invoiceNumber`),
    INDEX `invoices_bookingId_idx`(`bookingId`),
    INDEX `invoices_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable: expenses
CREATE TABLE `expenses` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `category` ENUM('salaries', 'utilities', 'supplies', 'maintenance', 'marketing', 'food_beverage', 'rent', 'transportation', 'miscellaneous') NOT NULL DEFAULT 'miscellaneous',
    `vendor` VARCHAR(150) NULL,
    `description` TEXT NULL,
    `amount` DECIMAL(10, 2) NOT NULL,
    `currency` VARCHAR(3) NOT NULL DEFAULT 'NPR',
    `method` ENUM('cash', 'esewa', 'khalti') NOT NULL DEFAULT 'cash',
    `reference` VARCHAR(100) NULL,
    `receiptUrl` VARCHAR(500) NULL,
    `incurredAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `createdBy` VARCHAR(100) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `expenses_category_idx`(`category`),
    INDEX `expenses_incurredAt_idx`(`incurredAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable: cash_drawer_sessions
CREATE TABLE `cash_drawer_sessions` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `openedBy` VARCHAR(100) NOT NULL,
    `closedBy` VARCHAR(100) NULL,
    `openingFloat` DECIMAL(10, 2) NOT NULL DEFAULT 0,
    `expectedCash` DECIMAL(10, 2) NOT NULL DEFAULT 0,
    `countedCash` DECIMAL(10, 2) NULL,
    `difference` DECIMAL(10, 2) NULL,
    `currency` VARCHAR(3) NOT NULL DEFAULT 'NPR',
    `status` ENUM('open', 'closed') NOT NULL DEFAULT 'open',
    `notes` TEXT NULL,
    `openedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `closedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `cash_drawer_sessions_status_idx`(`status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable: daily_closes
CREATE TABLE `daily_closes` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `businessDate` DATE NOT NULL,
    `openingBalance` DECIMAL(10, 2) NOT NULL DEFAULT 0,
    `totalCash` DECIMAL(10, 2) NOT NULL DEFAULT 0,
    `totalDigital` DECIMAL(10, 2) NOT NULL DEFAULT 0,
    `totalExpenses` DECIMAL(10, 2) NOT NULL DEFAULT 0,
    `totalRefunds` DECIMAL(10, 2) NOT NULL DEFAULT 0,
    `expectedClosing` DECIMAL(10, 2) NOT NULL DEFAULT 0,
    `countedClosing` DECIMAL(10, 2) NULL,
    `difference` DECIMAL(10, 2) NULL,
    `currency` VARCHAR(3) NOT NULL DEFAULT 'NPR',
    `status` ENUM('open', 'closed') NOT NULL DEFAULT 'closed',
    `closedBy` VARCHAR(100) NULL,
    `notes` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `daily_closes_businessDate_key`(`businessDate`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `payment_transactions` ADD CONSTRAINT `payment_transactions_paymentId_fkey` FOREIGN KEY (`paymentId`) REFERENCES `payments`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE `payment_transactions` ADD CONSTRAINT `payment_transactions_bookingId_fkey` FOREIGN KEY (`bookingId`) REFERENCES `bookings`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE `payment_transactions` ADD CONSTRAINT `payment_transactions_serviceOrderId_fkey` FOREIGN KEY (`serviceOrderId`) REFERENCES `service_orders`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE `refunds` ADD CONSTRAINT `refunds_paymentId_fkey` FOREIGN KEY (`paymentId`) REFERENCES `payments`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `refunds` ADD CONSTRAINT `refunds_bookingId_fkey` FOREIGN KEY (`bookingId`) REFERENCES `bookings`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE `deposits` ADD CONSTRAINT `deposits_bookingId_fkey` FOREIGN KEY (`bookingId`) REFERENCES `bookings`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE `deposits` ADD CONSTRAINT `deposits_guestId_fkey` FOREIGN KEY (`guestId`) REFERENCES `guests`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE `invoices` ADD CONSTRAINT `invoices_bookingId_fkey` FOREIGN KEY (`bookingId`) REFERENCES `bookings`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE `invoices` ADD CONSTRAINT `invoices_guestId_fkey` FOREIGN KEY (`guestId`) REFERENCES `guests`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- Seed default tax configuration (safe on empty table)
INSERT INTO `tax_rates` (`name`, `rate`, `type`, `appliesTo`, `isDefault`, `isActive`, `updatedAt`) VALUES
('VAT 13%', 13.00, 'percentage', 'all', true, true, CURRENT_TIMESTAMP(3)),
('Service Charge 10%', 10.00, 'percentage', 'all', false, true, CURRENT_TIMESTAMP(3));

-- Seed invoice numbering sequence for the current year
INSERT INTO `invoice_sequences` (`name`, `prefix`, `year`, `currentValue`, `updatedAt`) VALUES
('invoice', 'INV', YEAR(CURRENT_DATE()), 0, CURRENT_TIMESTAMP(3));
