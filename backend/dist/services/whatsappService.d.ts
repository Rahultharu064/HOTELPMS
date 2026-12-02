export declare const isWhatsAppConfigured: () => boolean;
/** Normalize a phone number to digits with country code. Defaults to Nepal (+977) for 10-digit numbers. */
export declare const normalizePhone: (phone: string) => string;
/** Send a WhatsApp text message. Returns true when delivered, false otherwise (never throws). */
export declare const sendWhatsAppMessage: (to: string, body: string) => Promise<boolean>;
/** Build + send a friendly booking-confirmation WhatsApp message to the guest. */
export declare const sendBookingConfirmationWhatsApp: (booking: any) => Promise<boolean>;
//# sourceMappingURL=whatsappService.d.ts.map