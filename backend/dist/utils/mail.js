"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendBookingRefundEmail = exports.sendBookingModifiedEmail = exports.sendBookingCancellationEmail = exports.sendGuestWelcomeEmail = exports.sendStaffWelcomeEmail = exports.sendBookingConfirmationEmail = exports.sendResetPasswordEmail = exports.sendOTPEmail = exports.sendEmail = exports.verifyEmailConfig = exports.resetEmailTransporter = exports.isEmailConfigured = void 0;
const config_1 = require("../config");
const smtpTransport_1 = require("./email/smtpTransport");
let smtpSession = null;
const isEmailConfigured = () => Boolean(config_1.config.email.user && config_1.config.email.pass);
exports.isEmailConfigured = isEmailConfigured;
const resetEmailTransporter = () => {
    smtpSession = null;
};
exports.resetEmailTransporter = resetEmailTransporter;
const initializeSmtp = async () => {
    if (smtpSession)
        return smtpSession;
    smtpSession = await (0, smtpTransport_1.createVerifiedSmtpTransporter)();
    return smtpSession;
};
/** Verify email delivery capability on server startup. */
const verifyEmailConfig = async () => {
    if (!(0, exports.isEmailConfigured)()) {
        console.warn('⚠️ Email service disabled: configure SMTP_USER and SMTP_PASS in environment.');
        return false;
    }
    try {
        const session = await initializeSmtp();
        console.log(`✅ Email service ready (SMTP ${session.hostname}:${session.port} via IPv4 ${session.connectHost})`);
        return true;
    }
    catch (error) {
        console.error('❌ SMTP verification failed:', error);
        return false;
    }
};
exports.verifyEmailConfig = verifyEmailConfig;
const sendEmail = async (to, subject, html) => {
    if (!(0, exports.isEmailConfigured)()) {
        console.error('[EmailError] Email not configured — set SMTP_USER and SMTP_PASS');
        return false;
    }
    try {
        const session = smtpSession ?? (await initializeSmtp());
        const info = await session.transporter.sendMail({
            from: `"Itahari Namuna Hotel" <${config_1.config.email.from || config_1.config.email.user}>`,
            to,
            subject,
            html,
        });
        console.log(`📧 Email sent via SMTP to ${to}: ${info.messageId}`);
        return true;
    }
    catch (error) {
        console.error(`[EmailError] SMTP failed for ${to}:`, error);
        return false;
    }
};
exports.sendEmail = sendEmail;
const sendOTPEmail = async (to, otp) => {
    const subject = 'Your OTP Code - Itahari Namuna Hotel';
    const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
      <h2 style="color: #14532D; text-align: center;">Itahari Namuna Hotel</h2>
      <p>Hello,</p>
      <p>Your One-Time Password (OTP) for verification is:</p>
      <div style="background: #f4f4f4; padding: 20px; text-align: center; font-size: 36px; font-weight: bold; letter-spacing: 8px; color: #14532D; border-radius: 8px; margin: 20px 0;">
        ${otp}
      </div>
      <p>This OTP will expire in <strong>10 minutes</strong>. If you did not request this, please ignore this email.</p>
      <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
      <p style="font-size: 12px; color: #888; text-align: center;">&copy; 2026 Itahari Namuna Hotel. All rights reserved.</p>
    </div>
  `;
    return (0, exports.sendEmail)(to, subject, html);
};
exports.sendOTPEmail = sendOTPEmail;
const sendResetPasswordEmail = async (to, token) => {
    const resetUrl = `${config_1.config.frontendUrl}/reset-password?token=${token}`;
    const subject = 'Reset Your Password - Itahari Namuna Hotel';
    const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
      <h2 style="color: #14532D; text-align: center;">Itahari Namuna Hotel</h2>
      <p>Hello,</p>
      <p>You requested to reset your password. Click the button below:</p>
      <div style="text-align: center; margin: 30px 0;">
        <a href="${resetUrl}" style="background: #14532D; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">Reset Password</a>
      </div>
      <p>Or copy this link: <a href="${resetUrl}" style="color: #14532D;">${resetUrl}</a></p>
      <p>This link expires in <strong>1 hour</strong>.</p>
      <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
      <p style="font-size: 12px; color: #888; text-align: center;">&copy; 2026 Itahari Namuna Hotel. All rights reserved.</p>
    </div>
  `;
    return (0, exports.sendEmail)(to, subject, html);
};
exports.sendResetPasswordEmail = sendResetPasswordEmail;
const sendBookingConfirmationEmail = async (to, bookingDetails) => {
    const subject = `Booking Confirmed - ${bookingDetails.bookingNumber}`;
    const html = `
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: auto; padding: 0; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden; background-color: #ffffff;">
      <div style="background: linear-gradient(135deg, #14532D 0%, #1F7A3A 100%); padding: 40px 20px; text-align: center; color: white;">
        <h1 style="margin: 0; font-size: 28px; font-weight: 800; letter-spacing: -0.025em;">Booking Confirmed!</h1>
        <p style="margin: 10px 0 0 0; opacity: 0.9; font-size: 16px;">Thank you for choosing Itahari Namuna Hotel</p>
      </div>
      
      <div style="padding: 30px;">
        <p style="font-size: 16px; color: #475569; margin-bottom: 24px;">Hello <strong>${bookingDetails.guest.firstName}</strong>,</p>
        <p style="font-size: 16px; color: #475569; line-height: 1.6;">Your reservation has been successfully received and confirmed. We are looking forward to welcoming you!</p>
        
        <div style="background-color: #f8fafc; border-radius: 12px; padding: 24px; margin: 30px 0; border: 1px solid #f1f5f9;">
          <h3 style="margin: 0 0 16px 0; color: #1e293b; font-size: 14px; text-transform: uppercase; letter-spacing: 0.1em;">Reservation Summary</h3>
          
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px 0; color: #64748b; font-size: 14px;">Booking Number:</td>
              <td style="padding: 8px 0; color: #1e293b; font-size: 14px; font-weight: 600; text-align: right;">${bookingDetails.bookingNumber}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #64748b; font-size: 14px;">Room Type:</td>
              <td style="padding: 8px 0; color: #1e293b; font-size: 14px; font-weight: 600; text-align: right;">${bookingDetails.room.roomType.name}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #64748b; font-size: 14px;">Check-in:</td>
              <td style="padding: 8px 0; color: #1e293b; font-size: 14px; font-weight: 600; text-align: right;">${new Date(bookingDetails.checkIn).toLocaleDateString()}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #64748b; font-size: 14px;">Check-out:</td>
              <td style="padding: 8px 0; color: #1e293b; font-size: 14px; font-weight: 600; text-align: right;">${new Date(bookingDetails.checkOut).toLocaleDateString()}</td>
            </tr>
            <tr>
              <td style="padding: 16px 0 8px 0; color: #1e293b; font-size: 16px; font-weight: 700; border-top: 1px solid #e2e8f0;">Total Amount:</td>
              <td style="padding: 16px 0 8px 0; color: #14532D; font-size: 18px; font-weight: 800; text-align: right; border-top: 1px solid #e2e8f0;">Rs. ${bookingDetails.totalAmount}</td>
            </tr>
          </table>
        </div>
        
        <div style="text-align: center; margin-top: 32px;">
          <a href="${config_1.config.frontendUrl}/profile" style="background-color: #14532D; color: white; padding: 14px 28px; text-decoration: none; border-radius: 10px; font-weight: 700; font-size: 14px; display: inline-block;">View Your Booking</a>
        </div>
      </div>
      
      <div style="background-color: #f8fafc; padding: 30px; text-align: center; border-top: 1px solid #e2e8f0;">
        <p style="margin: 0; font-size: 14px; color: #64748b;">Need help? Contact us at info@itaharinamuna.edu.np</p>
        <div style="margin-top: 20px; font-size: 12px; color: #94a3b8;">
          &copy; 2026 Itahari Namuna Hotel. All rights reserved.
        </div>
      </div>
    </div>
  `;
    return (0, exports.sendEmail)(to, subject, html);
};
exports.sendBookingConfirmationEmail = sendBookingConfirmationEmail;
const sendStaffWelcomeEmail = async (to, staffName, role, temporaryPassword) => {
    const loginUrl = `${config_1.config.frontendUrl}/admin/login`;
    const subject = 'Welcome to the Team - Itahari Namuna Hotel';
    const roleDisplay = role.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase());
    const html = `
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: auto; padding: 0; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden; background-color: #ffffff;">
      <div style="background: linear-gradient(135deg, #14532D 0%, #1F7A3A 100%); padding: 40px 20px; text-align: center; color: white;">
        <h1 style="margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -0.025em;">Welcome to ITNAMUNA</h1>
        <p style="margin: 10px 0 0 0; opacity: 0.9; font-size: 14px; text-transform: uppercase; letter-spacing: 0.1em;">Staff Portal Invitation</p>
      </div>
      
      <div style="padding: 30px;">
        <p style="font-size: 16px; color: #475569; margin-bottom: 24px;">Hello <strong>${staffName}</strong>,</p>
        <p style="font-size: 16px; color: #475569; line-height: 1.6;">Your staff account has been created for the <strong>${roleDisplay}</strong> department at Itahari Namuna Hotel.</p>
        
        <div style="background-color: #f8fafc; border-radius: 12px; padding: 24px; margin: 30px 0; border: 1px solid #f1f5f9;">
          <h3 style="margin: 0 0 16px 0; color: #1e293b; font-size: 14px; text-transform: uppercase; letter-spacing: 0.1em;">Your Login Credentials</h3>
          
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px 0; color: #64748b; font-size: 14px;">Email/Username:</td>
              <td style="padding: 8px 0; color: #1e293b; font-size: 14px; font-weight: 600; text-align: right;">${to}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #64748b; font-size: 14px;">Temporary Password:</td>
              <td style="padding: 8px 0; color: #1e293b; font-size: 14px; font-weight: 600; text-align: right; background: #fff; border: 1px dashed #cbd5e1; padding: 4px 8px;">${temporaryPassword}</td>
            </tr>
          </table>
          <p style="margin: 16px 0 0 0; font-size: 12px; color: #ef4444; font-weight: 600;">You will be required to change this password upon your first login.</p>
        </div>
        
        <div style="text-align: center; margin-top: 32px;">
          <a href="${loginUrl}" style="background-color: #14532D; color: white; padding: 14px 28px; text-decoration: none; border-radius: 10px; font-weight: 700; font-size: 14px; display: inline-block;">Access Staff Portal</a>
        </div>
      </div>
      
      <div style="background-color: #f8fafc; padding: 30px; text-align: center; border-top: 1px solid #e2e8f0;">
        <p style="margin: 0; font-size: 13px; color: #64748b;">This is an automated system message. Please do not reply.</p>
        <div style="margin-top: 20px; font-size: 11px; color: #94a3b8;">
          &copy; 2026 Itahari Namuna Hotel PMS &bull; Security & Performance
        </div>
      </div>
    </div>
  `;
    return (0, exports.sendEmail)(to, subject, html);
};
exports.sendStaffWelcomeEmail = sendStaffWelcomeEmail;
const sendGuestWelcomeEmail = async (to, guestName) => {
    const loginUrl = `${config_1.config.frontendUrl}/login`;
    const subject = 'Welcome to Itahari Namuna Hotel';
    const html = `
    <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: auto; padding: 0; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden; background-color: #ffffff;">
      <div style="background: linear-gradient(135deg, #14532D 0%, #1F7A3A 100%); padding: 40px 20px; text-align: center; color: white;">
        <h1 style="margin: 0; font-size: 28px; font-weight: 800; letter-spacing: -0.025em;">Welcome!</h1>
        <p style="margin: 10px 0 0 0; opacity: 0.9; font-size: 16px;">We are thrilled to have you here.</p>
      </div>
      
      <div style="padding: 30px;">
        <p style="font-size: 16px; color: #475569; margin-bottom: 24px;">Hello <strong>${guestName}</strong>,</p>
        <p style="font-size: 16px; color: #475569; line-height: 1.6;">Thank you for registering at Itahari Namuna Hotel! Your account has been successfully created. You can now book rooms, view your booking history, and manage your profile easily through our portal.</p>
        
        <div style="text-align: center; margin-top: 32px;">
          <a href="${loginUrl}" style="background-color: #14532D; color: white; padding: 14px 28px; text-decoration: none; border-radius: 10px; font-weight: 700; font-size: 14px; display: inline-block;">Login to Your Account</a>
        </div>
      </div>
      
      <div style="background-color: #f8fafc; padding: 30px; text-align: center; border-top: 1px solid #e2e8f0;">
        <p style="margin: 0; font-size: 14px; color: #64748b;">Need help? Contact us at info@itaharinamuna.edu.np</p>
        <div style="margin-top: 20px; font-size: 12px; color: #94a3b8;">
          &copy; 2026 Itahari Namuna Hotel. All rights reserved.
        </div>
      </div>
    </div>
  `;
    return (0, exports.sendEmail)(to, subject, html);
};
exports.sendGuestWelcomeEmail = sendGuestWelcomeEmail;
const emailShell = (heading, subtitle, body) => `
  <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: auto; padding: 0; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden; background-color: #ffffff;">
    <div style="background: linear-gradient(135deg, #14532D 0%, #1F7A3A 100%); padding: 40px 20px; text-align: center; color: white;">
      <h1 style="margin: 0; font-size: 26px; font-weight: 800; letter-spacing: -0.025em;">${heading}</h1>
      <p style="margin: 10px 0 0 0; opacity: 0.9; font-size: 15px;">${subtitle}</p>
    </div>
    <div style="padding: 30px;">
      ${body}
    </div>
    <div style="background-color: #f8fafc; padding: 24px; text-align: center; border-top: 1px solid #e2e8f0;">
      <p style="margin: 0; font-size: 13px; color: #64748b;">Need help? Contact us at info@itaharinamuna.edu.np</p>
      <div style="margin-top: 12px; font-size: 12px; color: #94a3b8;">&copy; 2026 Itahari Namuna Hotel. All rights reserved.</div>
    </div>
  </div>
`;
const sendBookingCancellationEmail = async (to, booking, refundAmount = 0) => {
    const subject = `Booking Cancelled - ${booking.bookingNumber}`;
    const refundLine = refundAmount > 0
        ? `<tr>
          <td style="padding: 16px 0 8px 0; color: #1e293b; font-size: 16px; font-weight: 700; border-top: 1px solid #e2e8f0;">Refund Amount:</td>
          <td style="padding: 16px 0 8px 0; color: #14532D; font-size: 18px; font-weight: 800; text-align: right; border-top: 1px solid #e2e8f0;">Rs. ${refundAmount.toFixed(2)}</td>
        </tr>
        <tr>
          <td colspan="2" style="padding: 4px 0 0 0; color: #64748b; font-size: 12px; text-align: right;">Refunds are processed to your original payment method within 5–7 business days.</td>
        </tr>`
        : '';
    const body = `
    <p style="font-size: 16px; color: #475569; margin-bottom: 24px;">Hello <strong>${booking.guest?.firstName || 'Guest'}</strong>,</p>
    <p style="font-size: 16px; color: #475569; line-height: 1.6;">Your booking has been cancelled as requested. We're sorry to see you go and hope to welcome you another time.</p>
    <div style="background-color: #f8fafc; border-radius: 12px; padding: 24px; margin: 30px 0; border: 1px solid #f1f5f9;">
      <h3 style="margin: 0 0 16px 0; color: #1e293b; font-size: 14px; text-transform: uppercase; letter-spacing: 0.1em;">Cancelled Booking</h3>
      <table style="width: 100%; border-collapse: collapse;">
        <tr>
          <td style="padding: 8px 0; color: #64748b; font-size: 14px;">Booking Number:</td>
          <td style="padding: 8px 0; color: #1e293b; font-size: 14px; font-weight: 600; text-align: right;">${booking.bookingNumber}</td>
        </tr>
        <tr>
          <td style="padding: 8px 0; color: #64748b; font-size: 14px;">Room:</td>
          <td style="padding: 8px 0; color: #1e293b; font-size: 14px; font-weight: 600; text-align: right;">${booking.room?.name || ''}</td>
        </tr>
        <tr>
          <td style="padding: 8px 0; color: #64748b; font-size: 14px;">Dates:</td>
          <td style="padding: 8px 0; color: #1e293b; font-size: 14px; font-weight: 600; text-align: right;">${new Date(booking.checkIn).toLocaleDateString()} – ${new Date(booking.checkOut).toLocaleDateString()}</td>
        </tr>
        ${refundLine}
      </table>
    </div>
  `;
    return (0, exports.sendEmail)(to, subject, emailShell('Booking Cancelled', 'Your reservation has been cancelled', body));
};
exports.sendBookingCancellationEmail = sendBookingCancellationEmail;
const sendBookingModifiedEmail = async (to, booking) => {
    const subject = `Booking Updated - ${booking.bookingNumber}`;
    const body = `
    <p style="font-size: 16px; color: #475569; margin-bottom: 24px;">Hello <strong>${booking.guest?.firstName || 'Guest'}</strong>,</p>
    <p style="font-size: 16px; color: #475569; line-height: 1.6;">Your booking details have been updated. Here is your latest reservation summary.</p>
    <div style="background-color: #f8fafc; border-radius: 12px; padding: 24px; margin: 30px 0; border: 1px solid #f1f5f9;">
      <h3 style="margin: 0 0 16px 0; color: #1e293b; font-size: 14px; text-transform: uppercase; letter-spacing: 0.1em;">Updated Booking</h3>
      <table style="width: 100%; border-collapse: collapse;">
        <tr>
          <td style="padding: 8px 0; color: #64748b; font-size: 14px;">Booking Number:</td>
          <td style="padding: 8px 0; color: #1e293b; font-size: 14px; font-weight: 600; text-align: right;">${booking.bookingNumber}</td>
        </tr>
        <tr>
          <td style="padding: 8px 0; color: #64748b; font-size: 14px;">Room:</td>
          <td style="padding: 8px 0; color: #1e293b; font-size: 14px; font-weight: 600; text-align: right;">${booking.room?.name || ''}</td>
        </tr>
        <tr>
          <td style="padding: 8px 0; color: #64748b; font-size: 14px;">Check-in:</td>
          <td style="padding: 8px 0; color: #1e293b; font-size: 14px; font-weight: 600; text-align: right;">${new Date(booking.checkIn).toLocaleDateString()}</td>
        </tr>
        <tr>
          <td style="padding: 8px 0; color: #64748b; font-size: 14px;">Check-out:</td>
          <td style="padding: 8px 0; color: #1e293b; font-size: 14px; font-weight: 600; text-align: right;">${new Date(booking.checkOut).toLocaleDateString()}</td>
        </tr>
        <tr>
          <td style="padding: 8px 0; color: #64748b; font-size: 14px;">Guests:</td>
          <td style="padding: 8px 0; color: #1e293b; font-size: 14px; font-weight: 600; text-align: right;">${booking.adults} Adult(s), ${booking.children} Child(ren)</td>
        </tr>
        <tr>
          <td style="padding: 16px 0 8px 0; color: #1e293b; font-size: 16px; font-weight: 700; border-top: 1px solid #e2e8f0;">Total Amount:</td>
          <td style="padding: 16px 0 8px 0; color: #14532D; font-size: 18px; font-weight: 800; text-align: right; border-top: 1px solid #e2e8f0;">Rs. ${booking.totalAmount}</td>
        </tr>
      </table>
    </div>
    <div style="text-align: center; margin-top: 24px;">
      <a href="${config_1.config.frontendUrl}/profile" style="background-color: #14532D; color: white; padding: 14px 28px; text-decoration: none; border-radius: 10px; font-weight: 700; font-size: 14px; display: inline-block;">View Your Booking</a>
    </div>
  `;
    return (0, exports.sendEmail)(to, subject, emailShell('Booking Updated', 'Your reservation details have changed', body));
};
exports.sendBookingModifiedEmail = sendBookingModifiedEmail;
const sendBookingRefundEmail = async (to, booking, amount) => {
    const subject = `Refund Processed - ${booking.bookingNumber}`;
    const body = `
    <p style="font-size: 16px; color: #475569; margin-bottom: 24px;">Hello <strong>${booking.guest?.firstName || 'Guest'}</strong>,</p>
    <p style="font-size: 16px; color: #475569; line-height: 1.6;">A refund for your booking has been processed.</p>
    <div style="background-color: #f8fafc; border-radius: 12px; padding: 24px; margin: 30px 0; border: 1px solid #f1f5f9;">
      <table style="width: 100%; border-collapse: collapse;">
        <tr>
          <td style="padding: 8px 0; color: #64748b; font-size: 14px;">Booking Number:</td>
          <td style="padding: 8px 0; color: #1e293b; font-size: 14px; font-weight: 600; text-align: right;">${booking.bookingNumber}</td>
        </tr>
        <tr>
          <td style="padding: 16px 0 8px 0; color: #1e293b; font-size: 16px; font-weight: 700; border-top: 1px solid #e2e8f0;">Refund Amount:</td>
          <td style="padding: 16px 0 8px 0; color: #14532D; font-size: 18px; font-weight: 800; text-align: right; border-top: 1px solid #e2e8f0;">Rs. ${amount.toFixed(2)}</td>
        </tr>
      </table>
      <p style="margin: 16px 0 0 0; font-size: 12px; color: #64748b;">Refunds are processed to your original payment method within 5–7 business days.</p>
    </div>
  `;
    return (0, exports.sendEmail)(to, subject, emailShell('Refund Processed', 'Your refund is on its way', body));
};
exports.sendBookingRefundEmail = sendBookingRefundEmail;
//# sourceMappingURL=mail.js.map