-- CreateTable: coupons
CREATE TABLE `coupons` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `code` VARCHAR(50) NOT NULL,
    `title` VARCHAR(150) NULL,
    `description` VARCHAR(255) NULL,
    `discountType` ENUM('percentage', 'fixed') NOT NULL DEFAULT 'percentage',
    `discountValue` DECIMAL(10, 2) NOT NULL,
    `minBookingAmount` DECIMAL(10, 2) NULL,
    `maxDiscount` DECIMAL(10, 2) NULL,
    `usageLimit` INTEGER NULL,
    `usedCount` INTEGER NOT NULL DEFAULT 0,
    `startsAt` DATETIME(3) NULL,
    `expiresAt` DATETIME(3) NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `coupons_code_key`(`code`),
    INDEX `coupons_isActive_idx`(`isActive`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable: coupon_redemptions
CREATE TABLE `coupon_redemptions` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `couponId` INTEGER NOT NULL,
    `bookingId` INTEGER NOT NULL,
    `guestId` INTEGER NULL,
    `amount` DECIMAL(10, 2) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `coupon_redemptions_bookingId_key`(`bookingId`),
    INDEX `coupon_redemptions_couponId_idx`(`couponId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AlterTable: bookings add coupon fields
ALTER TABLE `bookings` ADD COLUMN `couponCode` VARCHAR(50) NULL,
                       ADD COLUMN `discountAmount` DECIMAL(10, 2) NOT NULL DEFAULT 0;

-- AddForeignKey
ALTER TABLE `coupon_redemptions` ADD CONSTRAINT `coupon_redemptions_couponId_fkey` FOREIGN KEY (`couponId`) REFERENCES `coupons`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE `coupon_redemptions` ADD CONSTRAINT `coupon_redemptions_bookingId_fkey` FOREIGN KEY (`bookingId`) REFERENCES `bookings`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Seed default promotional offers (safe upsert by unique code)
INSERT INTO `coupons` (`code`, `title`, `description`, `discountType`, `discountValue`, `minBookingAmount`, `maxDiscount`, `isActive`, `updatedAt`) VALUES
('WELCOME10', 'Welcome Offer', 'Get 10% off your first stay with us.', 'percentage', 10, 0, 2000, true, CURRENT_TIMESTAMP(3)),
('WEEKEND15', 'Weekend Getaway', 'Save 15% on weekend stays.', 'percentage', 15, 5000, 5000, true, CURRENT_TIMESTAMP(3)),
('STAY3000', 'Long Stay Saver', 'Flat Rs. 3000 off on longer stays.', 'fixed', 3000, 15000, NULL, true, CURRENT_TIMESTAMP(3));
