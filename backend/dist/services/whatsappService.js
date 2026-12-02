"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendBookingConfirmationWhatsApp = exports.sendWhatsAppMessage = exports.normalizePhone = exports.isWhatsAppConfigured = void 0;
const config_1 = require("../config");
/**
 * WhatsApp confirmation service.
 *
 * Supports two providers (configured via env):
 *  - `meta`   → WhatsApp Cloud API (graph.facebook.com)
 *  - `twilio` → Twilio WhatsApp API
 *
 * When `WHATSAPP_ENABLED` is not `true` (or a provider is not fully configured),
 * `sendWhatsAppMessage` is a safe no-op that logs to the console. This lets the
 * application ship before a provider account is connected.
 */
const { provider, enabled } = config_1.config.whatsapp;
const isWhatsAppConfigured = () => {
    if (!enabled || provider === 'none')
        return false;
    if (provider === 'meta') {
        return Boolean(config_1.config.whatsapp.phoneNumberId && config_1.config.whatsapp.accessToken);
    }
    if (provider === 'twilio') {
        return Boolean(config_1.config.whatsapp.twilioAccountSid &&
            config_1.config.whatsapp.twilioAuthToken &&
            config_1.config.whatsapp.fromNumber);
    }
    return false;
};
exports.isWhatsAppConfigured = isWhatsAppConfigured;
/** Normalize a phone number to digits with country code. Defaults to Nepal (+977) for 10-digit numbers. */
const normalizePhone = (phone) => {
    const digits = (phone || '').replace(/\D/g, '');
    if (!digits)
        return '';
    if (digits.startsWith('977'))
        return digits;
    if (digits.length === 10)
        return `977${digits}`;
    return digits;
};
exports.normalizePhone = normalizePhone;
const sendViaMeta = async (to, body) => {
    const url = `https://graph.facebook.com/v20.0/${config_1.config.whatsapp.phoneNumberId}/messages`;
    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${config_1.config.whatsapp.accessToken}`,
        },
        body: JSON.stringify({
            messaging_product: 'whatsapp',
            to,
            type: 'text',
            text: { preview_url: false, body },
        }),
    });
    if (!response.ok) {
        const detail = await response.text().catch(() => '');
        console.error(`[WhatsAppError] Meta API responded ${response.status}: ${detail}`);
        return false;
    }
    return true;
};
const sendViaTwilio = async (to, body) => {
    const sid = config_1.config.whatsapp.twilioAccountSid;
    const url = `https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`;
    const auth = Buffer.from(`${sid}:${config_1.config.whatsapp.twilioAuthToken}`).toString('base64');
    const params = new URLSearchParams({
        From: config_1.config.whatsapp.fromNumber.startsWith('whatsapp:')
            ? config_1.config.whatsapp.fromNumber
            : `whatsapp:${config_1.config.whatsapp.fromNumber}`,
        To: `whatsapp:+${to}`,
        Body: body,
    });
    const response = await fetch(url, {
        method: 'POST',
        headers: {
            Authorization: `Basic ${auth}`,
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: params.toString(),
    });
    if (!response.ok) {
        const detail = await response.text().catch(() => '');
        console.error(`[WhatsAppError] Twilio API responded ${response.status}: ${detail}`);
        return false;
    }
    return true;
};
/** Send a WhatsApp text message. Returns true when delivered, false otherwise (never throws). */
const sendWhatsAppMessage = async (to, body) => {
    const recipient = (0, exports.normalizePhone)(to);
    if (!recipient) {
        console.warn('[WhatsApp] Skipped: no recipient phone number provided.');
        return false;
    }
    if (!(0, exports.isWhatsAppConfigured)()) {
        console.log(`[WhatsApp] Disabled/unconfigured — would send to ${recipient}: ${body.slice(0, 80)}…`);
        return false;
    }
    try {
        if (provider === 'meta')
            return await sendViaMeta(recipient, body);
        if (provider === 'twilio')
            return await sendViaTwilio(recipient, body);
        return false;
    }
    catch (error) {
        console.error('[WhatsAppError] Failed to send message:', error);
        return false;
    }
};
exports.sendWhatsAppMessage = sendWhatsAppMessage;
const formatDate = (value) => {
    if (!value)
        return '—';
    const date = new Date(value);
    if (Number.isNaN(date.getTime()))
        return '—';
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};
/** Build + send a friendly booking-confirmation WhatsApp message to the guest. */
const sendBookingConfirmationWhatsApp = async (booking) => {
    const phone = booking?.guest?.phone;
    if (!phone)
        return false;
    const guestName = [booking?.guest?.firstName, booking?.guest?.lastName].filter(Boolean).join(' ') || 'Guest';
    const roomName = booking?.room?.name || booking?.room?.roomType?.name || 'your room';
    const reference = booking?.bookingNumber || booking?.id;
    const checkIn = formatDate(booking?.checkIn || booking?.checkInDate);
    const checkOut = formatDate(booking?.checkOut || booking?.checkOutDate);
    const message = [
        `Hi ${guestName}, your booking at Itahari Namuna Hotel is confirmed. ✅`,
        ``,
        `Reference: ${reference}`,
        `Room: ${roomName}`,
        `Check-in: ${checkIn}`,
        `Check-out: ${checkOut}`,
        ``,
        `We look forward to welcoming you. Reply to this message for any assistance.`,
    ].join('\n');
    return (0, exports.sendWhatsAppMessage)(phone, message);
};
exports.sendBookingConfirmationWhatsApp = sendBookingConfirmationWhatsApp;
//# sourceMappingURL=whatsappService.js.map