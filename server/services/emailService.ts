import nodemailer from 'nodemailer';
import { formatDisplayDate } from '../utils/formatters.js';
import { getClientUrl } from '../config/urls.js';

interface BookingEmailData {
  customerName: string;
  customerEmail: string;
  bookingId: string;
  service: string;
  shootDays: number;
  startDate: string;
  endDate: string;
  dailyDuration: string;
  location: string;
  status: string;
  trackingUrl?: string;
  rejectReason?: string;
  rejectionNote?: string;
}

export interface AdminBookingNotificationData {
  bookingId: string;
  service: string;
  shootDays: number;
  startDate: string;
  endDate: string;
  dailyDuration: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  location: string;
  message?: string;
  additionalRequirements?: string;
  status: string;
}

/**
 * Creates a Nodemailer Transporter targeting Gmail SMTP on a specified port.
 */
const createGmailTransporter = (port: number, secure: boolean) => {
  const user = (process.env.GMAIL_USER || '').trim();
  const rawPass = (process.env.GMAIL_APP_PASSWORD || '').trim();
  const pass = rawPass.replace(/\s+/g, '');

  return nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port,
    secure,
    auth: { user, pass },
    tls: {
      rejectUnauthorized: false,
    },
    connectionTimeout: 15000,
    greetingTimeout: 15000,
    socketTimeout: 20000,
  });
};

/**
 * Multi-provider Email Dispatcher:
 * 1. Resend HTTPS API (Port 443 — 100% bypasses Render firewall)
 * 2. Brevo HTTPS API (Port 443 — 100% bypasses Render firewall, 300 free emails/day)
 * 3. Custom SMTP Host/Port (e.g. smtp-relay.brevo.com:587)
 * 4. Gmail SMTP Fallback (Port 465 SSL -> Port 587 STARTTLS)
 */
const dispatchEmail = async (mailOptions: nodemailer.SendMailOptions): Promise<boolean> => {
  const user = (process.env.GMAIL_USER || '').trim();
  const rawPass = (process.env.GMAIL_APP_PASSWORD || '').trim();
  const pass = rawPass.replace(/\s+/g, '');

  const resendApiKey = (process.env.RESEND_API_KEY || '').trim();
  const brevoApiKey = (process.env.BREVO_API_KEY || '').trim();
  const customSmtpHost = (process.env.SMTP_HOST || '').trim();
  const customSmtpPort = parseInt(process.env.SMTP_PORT || '587', 10);
  const customSmtpUser = (process.env.SMTP_USER || user).trim();
  const customSmtpPass = (process.env.SMTP_PASS || pass).trim();

  // Option 1: Resend HTTP API (HTTPS Port 443)
  if (resendApiKey) {
    try {
      console.log(`[Email System] Dispatching via Resend HTTPS API to ${mailOptions.to}...`);
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM || `SnapCentral Studio <onboarding@resend.dev>`,
          to: [mailOptions.to],
          subject: mailOptions.subject,
          html: mailOptions.html,
        }),
      });
      if (response.ok) {
        console.log(`[Email System Success] Resend HTTPS API delivered email to ${mailOptions.to}`);
        return true;
      }
      const errText = await response.text();
      console.warn(`[Email System Warning] Resend API error (${response.status}): ${errText}`);
    } catch (e: any) {
      console.warn(`[Email System Warning] Resend API exception: ${e.message}`);
    }
  }

  // Option 2: Brevo HTTP API (HTTPS Port 443)
  if (brevoApiKey) {
    try {
      console.log(`[Email System] Dispatching via Brevo HTTPS API to ${mailOptions.to}...`);
      const response = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'api-key': brevoApiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sender: { name: 'SnapCentral Studio', email: user || 'admin@snapcentral.com' },
          to: [{ email: mailOptions.to }],
          subject: mailOptions.subject,
          htmlContent: mailOptions.html,
        }),
      });
      if (response.ok) {
        console.log(`[Email System Success] Brevo HTTPS API delivered email to ${mailOptions.to}`);
        return true;
      }
      const errText = await response.text();
      console.warn(`[Email System Warning] Brevo API error (${response.status}): ${errText}`);
    } catch (e: any) {
      console.warn(`[Email System Warning] Brevo API exception: ${e.message}`);
    }
  }

  // Option 3: Custom SMTP Host & Port
  if (customSmtpHost) {
    try {
      console.log(`[Email System] Dispatching via Custom SMTP (${customSmtpHost}:${customSmtpPort})...`);
      const customTransporter = nodemailer.createTransport({
        host: customSmtpHost,
        port: customSmtpPort,
        secure: customSmtpPort === 465,
        auth: { user: customSmtpUser, pass: customSmtpPass },
        tls: { rejectUnauthorized: false },
        connectionTimeout: 15000,
      });
      await customTransporter.sendMail({
        ...mailOptions,
        from: `"SnapCentral Studio" <${customSmtpUser}>`,
      });
      console.log(`[Email System Success] Custom SMTP delivered email to ${mailOptions.to}`);
      return true;
    } catch (e: any) {
      console.warn(`[Email System Warning] Custom SMTP failed: ${e.message}`);
    }
  }

  // Option 4: Gmail SMTP fallback
  if (!user || !pass) {
    console.warn('[Email System Warning] Missing GMAIL_USER or GMAIL_APP_PASSWORD environment variables. Email logged via streamTransport.');
    const mockTransporter = nodemailer.createTransport({
      streamTransport: true,
      newline: 'unix',
      buffer: true,
    });
    const info = await mockTransporter.sendMail(mailOptions);
    console.log('[Email System Stream Output]:', info.message?.toString());
    return true;
  }

  const fromHeader = `"SnapCentral Studio" <${user}>`;
  const finalMailOptions = {
    ...mailOptions,
    from: fromHeader,
  };

  // Attempt Port 465 (SSL)
  try {
    const transporter465 = createGmailTransporter(465, true);
    await transporter465.sendMail(finalMailOptions);
    console.log(`[Email System Success] Delivered email to ${finalMailOptions.to} (Port 465 SSL)`);
    return true;
  } catch (err465: any) {
    console.warn(`[Email System Warning] Port 465 SSL attempt failed (${err465.message}). Retrying via Port 587 STARTTLS...`);
  }

  // Attempt Port 587 (STARTTLS)
  try {
    const transporter587 = createGmailTransporter(587, false);
    await transporter587.sendMail(finalMailOptions);
    console.log(`[Email System Success] Delivered email to ${finalMailOptions.to} (Port 587 STARTTLS)`);
    return true;
  } catch (err587: any) {
    console.error(`[Email System Error] Gmail SMTP timed out on Render (${err587.message}).`);
    return false;
  }
};

export const verifyAndTestEmailSystem = async (): Promise<{ success: boolean; message: string; details?: string }> => {
  const user = (process.env.GMAIL_USER || '').trim();
  const rawPass = (process.env.GMAIL_APP_PASSWORD || '').trim();
  const pass = rawPass.replace(/\s+/g, '');
  const resendApiKey = (process.env.RESEND_API_KEY || '').trim();
  const brevoApiKey = (process.env.BREVO_API_KEY || '').trim();

  if (resendApiKey) {
    try {
      const testRecipient = user && user.includes('@') ? user : 'admin@snapcentral.com';
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM || `SnapCentral Studio <onboarding@resend.dev>`,
          to: [testRecipient],
          subject: 'SnapCentral — Resend HTTPS API Connection Test',
          html: `
            <div style="font-family: Arial, sans-serif; padding: 20px; background: #09090B; color: #FFFFFF; border-radius: 8px;">
              <h2 style="color: #FCA311; margin-top: 0;">SnapCentral Resend HTTPS API Verified!</h2>
              <p>Your production Resend HTTPS Email API is 100% active and unblocked on Render (Port 443).</p>
              <p><strong>Recipient:</strong> ${testRecipient}</p>
              <p><strong>Server Time:</strong> ${new Date().toISOString()}</p>
            </div>
          `,
        }),
      });

      if (response.ok) {
        return {
          success: true,
          message: `Resend HTTPS API Verified! Test email successfully sent to ${testRecipient} over Port 443.`,
        };
      }
      const errText = await response.text();
      return {
        success: false,
        message: `Resend API Error (${response.status}): ${errText}`,
      };
    } catch (e: any) {
      return {
        success: false,
        message: `Resend API Exception: ${e.message}`,
      };
    }
  }

  if (brevoApiKey) {
    return {
      success: true,
      message: 'Brevo HTTPS API Key configured (Port 443 — 100% bypasses Render firewall).',
    };
  }

  if (!user || !pass) {
    return {
      success: false,
      message: 'GMAIL_USER or GMAIL_APP_PASSWORD environment variable is missing on Render.',
      details: 'Add GMAIL_USER and GMAIL_APP_PASSWORD in Render Dashboard -> snapcentral -> Environment tab.',
    };
  }

  // Test Port 465 SSL
  try {
    const transporter465 = createGmailTransporter(465, true);
    await transporter465.verify();
    return {
      success: true,
      message: `Gmail SMTP Verified! Connected successfully to ${user} via Port 465 (SSL).`,
    };
  } catch (err465: any) {
    console.warn(`[Test Email Warning] Port 465 verification failed (${err465.message}). Retrying via Port 587 STARTTLS...`);
  }

  // Test Port 587 STARTTLS
  try {
    const transporter587 = createGmailTransporter(587, false);
    await transporter587.verify();
    return {
      success: true,
      message: `Gmail SMTP Verified! Connected successfully to ${user} via Port 587 (STARTTLS).`,
    };
  } catch (err587: any) {
    return {
      success: false,
      message: `Render Firewall Connection Timeout (ETIMEDOUT): Render's free tier restricts outbound raw TCP SMTP ports (465 & 587) to smtp.gmail.com.`,
      details: `Solution: Add a free RESEND_API_KEY (from resend.com) or BREVO_API_KEY (from brevo.com) to Render Environment tab. HTTPS API uses Port 443 which is 100% open on Render.`,
    };
  }
};

export const sendBookingConfirmationEmail = async (data: BookingEmailData): Promise<boolean> => {
  try {
    const clientUrl = getClientUrl();
    const trackingUrl = data.trackingUrl || `${clientUrl}/booking-status?id=${data.bookingId}`;
    const datesFormatted =
      data.shootDays > 1
        ? `${formatDisplayDate(data.startDate)} to ${formatDisplayDate(data.endDate)} (${data.shootDays} Days)`
        : formatDisplayDate(data.startDate);

    const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; background-color: #0B132B; color: #FFFFFF; margin: 0; padding: 20px; }
        .container { max-width: 600px; margin: 0 auto; background-color: #1C2541; border: 1px solid #3A506B; border-radius: 8px; overflow: hidden; }
        .header { background-color: #0B132B; padding: 30px 20px; text-align: center; border-bottom: 2px solid #FCA311; }
        .logo { font-size: 24px; font-weight: bold; letter-spacing: 3px; color: #FFFFFF; }
        .logo span { color: #FCA311; }
        .content { padding: 30px 25px; color: #E0E1DD; line-height: 1.6; }
        .booking-id-box { background-color: #0B132B; border: 1px dashed #FCA311; border-radius: 6px; padding: 15px; text-align: center; margin: 20px 0; }
        .booking-id-label { font-size: 12px; text-transform: uppercase; letter-spacing: 1px; color: #B8BDC9; }
        .booking-id-val { font-size: 28px; font-weight: bold; letter-spacing: 4px; color: #FCA311; margin-top: 5px; }
        .detail-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #2B3A5A; font-size: 14px; }
        .detail-label { color: #8D99AE; }
        .detail-val { color: #FFFFFF; font-weight: 500; text-align: right; }
        .btn { display: inline-block; background-color: #FCA311; color: #0B132B !important; font-weight: bold; text-decoration: none; padding: 12px 30px; border-radius: 4px; letter-spacing: 1px; margin-top: 25px; text-align: center; }
        .footer { background-color: #070D1E; padding: 20px; text-align: center; font-size: 12px; color: #8D99AE; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="logo">SNAP<span>CENTRAL</span></div>
          <p style="margin: 5px 0 0 0; font-size: 13px; letter-spacing: 1px; color: #B8BDC9;">LUXURY CINEMATIC PHOTOGRAPHY</p>
        </div>
        <div class="content">
          <h2 style="color: #FFFFFF; margin-top: 0;">We Received Your Booking Request!</h2>
          <p>Dear ${data.customerName},</p>
          <p>Thank you for choosing SnapCentral. We have received your photography session request and our team is currently reviewing your schedule details.</p>
          
          <div class="booking-id-box">
            <div class="booking-id-label">Your 10-Digit Booking ID</div>
            <div class="booking-id-val">${data.bookingId}</div>
          </div>

          <div style="margin: 20px 0;">
            <div class="detail-row">
              <span class="detail-label">Service:</span>
              <span class="detail-val">${data.service}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Requested Date(s):</span>
              <span class="detail-val">${datesFormatted}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Daily Duration:</span>
              <span class="detail-val">${data.dailyDuration}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Location:</span>
              <span class="detail-val">${data.location}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Initial Status:</span>
              <span class="detail-val" style="color: #FCA311;">Pending Review</span>
            </div>
          </div>

          <p style="font-size: 13px; color: #B8BDC9;">You can check your booking status in real-time at any time using your 10-digit Booking ID on our portal.</p>
          
          <div style="text-align: center;">
            <a href="${trackingUrl}" class="btn">Track Booking Status</a>
          </div>
        </div>
        <div class="footer">
          <p style="margin: 0;">SnapCentral Photography Studio • 450 Studio Lane, Creative District, NY</p>
          <p style="margin: 5px 0 0 0;">For inquiries, contact contact@snapcentral.com</p>
        </div>
      </div>
    </body>
    </html>
    `;

    return await dispatchEmail({
      to: data.customerEmail,
      subject: `SnapCentral — Booking Request Received [ID: ${data.bookingId}]`,
      html,
    });
  } catch (err: any) {
    console.error(`[Email Error] Failed to send confirmation email for booking ${data.bookingId}:`, err.message);
    return false;
  }
};

export const sendBookingApprovalEmail = async (data: BookingEmailData): Promise<boolean> => {
  try {
    const clientUrl = getClientUrl();
    const trackingUrl = data.trackingUrl || `${clientUrl}/booking-status?id=${data.bookingId}`;
    const datesFormatted =
      data.shootDays > 1
        ? `${formatDisplayDate(data.startDate)} to ${formatDisplayDate(data.endDate)} (${data.shootDays} Days)`
        : formatDisplayDate(data.startDate);

    const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; background-color: #0B132B; color: #FFFFFF; margin: 0; padding: 20px; }
        .container { max-width: 600px; margin: 0 auto; background-color: #1C2541; border: 1px solid #3A506B; border-radius: 8px; overflow: hidden; }
        .header { background-color: #0B132B; padding: 30px 20px; text-align: center; border-bottom: 2px solid #2ECC71; }
        .logo { font-size: 24px; font-weight: bold; letter-spacing: 3px; color: #FFFFFF; }
        .logo span { color: #2ECC71; }
        .content { padding: 30px 25px; color: #E0E1DD; line-height: 1.6; }
        .status-badge { display: inline-block; background-color: rgba(46, 204, 113, 0.2); border: 1px solid #2ECC71; color: #2ECC71; padding: 6px 14px; border-radius: 20px; font-weight: bold; font-size: 13px; text-transform: uppercase; }
        .detail-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #2B3A5A; font-size: 14px; }
        .detail-label { color: #8D99AE; }
        .detail-val { color: #FFFFFF; font-weight: 500; text-align: right; }
        .btn { display: inline-block; background-color: #2ECC71; color: #0B132B !important; font-weight: bold; text-decoration: none; padding: 12px 30px; border-radius: 4px; letter-spacing: 1px; margin-top: 25px; text-align: center; }
        .footer { background-color: #070D1E; padding: 20px; text-align: center; font-size: 12px; color: #8D99AE; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="logo">SNAP<span>CENTRAL</span></div>
          <p style="margin: 5px 0 0 0; font-size: 13px; letter-spacing: 1px; color: #B8BDC9;">LUXURY CINEMATIC PHOTOGRAPHY</p>
        </div>
        <div class="content">
          <div style="text-align: center; margin-bottom: 20px;">
            <span class="status-badge">Booking Approved</span>
          </div>
          <h2 style="color: #FFFFFF; margin-top: 0; text-align: center;">Your SnapCentral Booking Is Confirmed!</h2>
          <p>Dear ${data.customerName},</p>
          <p>We are delighted to confirm that your photography booking has been officially approved. Our lead photographer has reserved the requested date(s) on our master production calendar.</p>
          
          <div style="background-color: #0B132B; border-radius: 6px; padding: 15px; margin: 20px 0;">
            <div class="detail-row">
              <span class="detail-label">Booking ID:</span>
              <span class="detail-val" style="color: #FCA311; font-weight: bold;">${data.bookingId}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Service:</span>
              <span class="detail-val">${data.service}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Confirmed Dates:</span>
              <span class="detail-val">${datesFormatted}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Daily Duration:</span>
              <span class="detail-val">${data.dailyDuration}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Location:</span>
              <span class="detail-val">${data.location}</span>
            </div>
          </div>

          <p>Our studio coordinator will be in touch shortly to finalize the creative moodboard, shot list, and timeline.</p>
          
          <div style="text-align: center;">
            <a href="${trackingUrl}" class="btn">View Booking Details</a>
          </div>
        </div>
        <div class="footer">
          <p style="margin: 0;">SnapCentral Photography Studio • 450 Studio Lane, Creative District, NY</p>
        </div>
      </div>
    </body>
    </html>
    `;

    return await dispatchEmail({
      to: data.customerEmail,
      subject: `SnapCentral — Your Booking Request Has Been Approved [ID: ${data.bookingId}]`,
      html,
    });
  } catch (err: any) {
    console.error(`[Email Error] Failed to send approval email for booking ${data.bookingId}:`, err.message);
    return false;
  }
};

export const sendBookingRejectionEmail = async (data: BookingEmailData): Promise<boolean> => {
  try {
    const clientUrl = getClientUrl();
    const datesFormatted =
      data.shootDays > 1
        ? `${formatDisplayDate(data.startDate)} to ${formatDisplayDate(data.endDate)}`
        : formatDisplayDate(data.startDate);

    const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; background-color: #0B132B; color: #FFFFFF; margin: 0; padding: 20px; }
        .container { max-width: 600px; margin: 0 auto; background-color: #1C2541; border: 1px solid #3A506B; border-radius: 8px; overflow: hidden; }
        .header { background-color: #0B132B; padding: 30px 20px; text-align: center; border-bottom: 2px solid #E74C3C; }
        .logo { font-size: 24px; font-weight: bold; letter-spacing: 3px; color: #FFFFFF; }
        .logo span { color: #E74C3C; }
        .content { padding: 30px 25px; color: #E0E1DD; line-height: 1.6; }
        .reason-box { background-color: #0B132B; border-left: 3px solid #E74C3C; border-radius: 4px; padding: 15px; margin: 20px 0; }
        .detail-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #2B3A5A; font-size: 14px; }
        .detail-label { color: #8D99AE; }
        .detail-val { color: #FFFFFF; font-weight: 500; text-align: right; }
        .btn { display: inline-block; background-color: #FCA311; color: #0B132B !important; font-weight: bold; text-decoration: none; padding: 12px 30px; border-radius: 4px; letter-spacing: 1px; margin-top: 25px; text-align: center; }
        .footer { background-color: #070D1E; padding: 20px; text-align: center; font-size: 12px; color: #8D99AE; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="logo">SNAP<span>CENTRAL</span></div>
          <p style="margin: 5px 0 0 0; font-size: 13px; letter-spacing: 1px; color: #B8BDC9;">LUXURY CINEMATIC PHOTOGRAPHY</p>
        </div>
        <div class="content">
          <h2 style="color: #FFFFFF; margin-top: 0;">Update Regarding Your Booking Request</h2>
          <p>Dear ${data.customerName},</p>
          <p>Thank you for your interest in SnapCentral. We have carefully reviewed your booking request for <strong>${data.service}</strong> on <strong>${datesFormatted}</strong> (Booking ID: ${data.bookingId}).</p>
          
          <p>Regrettably, we are unable to accept this booking request at this time due to scheduling or production constraints.</p>

          <div class="reason-box">
            <div style="font-size: 12px; text-transform: uppercase; color: #E74C3C; font-weight: bold; margin-bottom: 5px;">Reason:</div>
            <div style="color: #FFFFFF; font-size: 14px;">${data.rejectReason || 'Unavailable on requested dates'}</div>
            ${data.rejectionNote ? `<div style="margin-top: 8px; color: #B8BDC9; font-size: 13px;">${data.rejectionNote}</div>` : ''}
          </div>

          <p>We welcome you to check alternative dates on our schedule or reach out to us directly so we can find an open date for your shoot.</p>
          
          <div style="text-align: center;">
            <a href="${clientUrl}/booking" class="btn">Explore Alternative Dates</a>
          </div>
        </div>
        <div class="footer">
          <p style="margin: 0;">SnapCentral Photography Studio • 450 Studio Lane, Creative District, NY</p>
          <p style="margin: 5px 0 0 0;">Phone: +1 (555) 234-5678 • Email: contact@snapcentral.com</p>
        </div>
      </div>
    </body>
    </html>
    `;

    return await dispatchEmail({
      to: data.customerEmail,
      subject: `SnapCentral — Update on Your Booking Request [ID: ${data.bookingId}]`,
      html,
    });
  } catch (err: any) {
    console.error(`[Email Error] Failed to send rejection email for booking ${data.bookingId}:`, err.message);
    return false;
  }
};

export const sendBookingCancellationEmail = async (data: BookingEmailData): Promise<boolean> => {
  try {
    const clientUrl = getClientUrl();
    const trackingUrl = data.trackingUrl || `${clientUrl}/booking-status?id=${data.bookingId}`;
    const datesFormatted =
      data.shootDays > 1
        ? `${formatDisplayDate(data.startDate)} to ${formatDisplayDate(data.endDate)} (${data.shootDays} Days)`
        : formatDisplayDate(data.startDate);

    const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; background-color: #09090B; color: #FFFFFF; margin: 0; padding: 20px; }
        .container { max-width: 600px; margin: 0 auto; background-color: #141417; border: 1px solid #1F1F23; border-radius: 12px; overflow: hidden; }
        .header { background-color: #0A0A0C; padding: 30px 20px; text-align: center; border-bottom: 2px solid #E74C3C; }
        .logo { font-size: 24px; font-weight: bold; letter-spacing: 3px; color: #FFFFFF; font-family: Georgia, serif; }
        .logo span { color: #C5A059; }
        .content { padding: 30px 25px; color: #E4E4E7; line-height: 1.6; }
        .status-badge { display: inline-block; background-color: rgba(231, 76, 60, 0.2); border: 1px solid #E74C3C; color: #E74C3C; padding: 6px 16px; border-radius: 20px; font-weight: bold; font-size: 13px; text-transform: uppercase; }
        .booking-box { background-color: #0D0D10; border: 1px solid #1F1F23; border-radius: 8px; padding: 20px; margin: 20px 0; }
        .detail-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #1A1A1C; font-size: 14px; }
        .detail-label { color: #8E8E9E; }
        .detail-val { color: #FFFFFF; font-weight: 500; text-align: right; }
        .btn { display: inline-block; background-color: #C5A059; color: #09090B !important; font-weight: bold; text-decoration: none; padding: 12px 30px; border-radius: 6px; letter-spacing: 1px; margin-top: 25px; text-align: center; }
        .footer { background-color: #0A0A0C; padding: 20px; text-align: center; font-size: 12px; color: #71717A; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="logo">SNAP<span>CENTRAL</span></div>
          <p style="margin: 5px 0 0 0; font-size: 12px; letter-spacing: 2px; color: #8E8E9E;">CINEMATIC PHOTOGRAPHY & STUDIO CRM</p>
        </div>
        <div class="content">
          <div style="text-align: center; margin-bottom: 20px;">
            <span class="status-badge">Booking Cancelled</span>
          </div>
          <h2 style="color: #FFFFFF; margin-top: 0; text-align: center;">Booking Schedule Status Update</h2>
          <p>Dear ${data.customerName},</p>
          <p>This email is to notify you that your photography booking for <strong>${data.service}</strong> has been marked as <strong>Cancelled</strong> on our studio schedule.</p>
          
          <div class="booking-box">
            <div class="detail-row">
              <span class="detail-label">10-Digit Booking ID:</span>
              <span class="detail-val" style="color: #C5A059; font-weight: bold; font-size: 16px;">${data.bookingId}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Service:</span>
              <span class="detail-val">${data.service}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Scheduled Date(s):</span>
              <span class="detail-val">${datesFormatted}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Current Status:</span>
              <span class="detail-val" style="color: #E74C3C; font-weight: bold;">Cancelled</span>
            </div>
            ${data.rejectReason ? `
            <div class="detail-row">
              <span class="detail-label">Notes/Reason:</span>
              <span class="detail-val">${data.rejectReason}</span>
            </div>` : ''}
          </div>

          <p style="font-size: 13px; color: #8E8E9E;">If you have any questions or wish to reschedule your session for an open date on our production calendar, please visit our studio portal.</p>
          
          <div style="text-align: center;">
            <a href="${trackingUrl}" class="btn">View Booking Status</a>
          </div>
        </div>
        <div class="footer">
          <p style="margin: 0;">SnapCentral Photography Studio • 450 Studio Lane, Creative District, NY</p>
          <p style="margin: 5px 0 0 0;">Email: contact@snapcentral.com • Phone: +1 (555) 234-5678</p>
        </div>
      </div>
    </body>
    </html>
    `;

    return await dispatchEmail({
      to: data.customerEmail,
      subject: `SnapCentral — Booking Request Cancelled [ID: ${data.bookingId}]`,
      html,
    });
  } catch (err: any) {
    console.error(`[Email Error] Failed to send cancellation email for booking ${data.bookingId}:`, err.message);
    return false;
  }
};

export const sendAdminNewBookingNotificationEmail = async (data: AdminBookingNotificationData): Promise<boolean> => {
  try {
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@snapcentral.com';
    const clientUrl = getClientUrl();
    const adminReviewUrl = `${clientUrl}/admin/bookings`;

    const datesFormatted =
      data.shootDays > 1
        ? `${formatDisplayDate(data.startDate)} to ${formatDisplayDate(data.endDate)} (${data.shootDays} Days)`
        : formatDisplayDate(data.startDate);

    const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; background-color: #09090B; color: #FFFFFF; margin: 0; padding: 20px; }
        .container { max-width: 620px; margin: 0 auto; background-color: #141417; border: 1px solid #1F1F23; border-radius: 12px; overflow: hidden; }
        .header { background-color: #0A0A0C; padding: 28px 24px; text-align: center; border-bottom: 2px solid #FCA311; }
        .logo { font-size: 24px; font-weight: bold; letter-spacing: 3px; color: #FFFFFF; font-family: Georgia, serif; }
        .logo span { color: #FCA311; }
        .content { padding: 30px 25px; color: #E4E4E7; line-height: 1.6; }
        .alert-badge { display: inline-block; background-color: rgba(252, 163, 17, 0.15); border: 1px solid #FCA311; color: #FCA311; padding: 6px 16px; border-radius: 20px; font-weight: bold; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; }
        .booking-box { background-color: #0D0D10; border: 1px solid #27272A; border-radius: 8px; padding: 20px; margin: 20px 0; }
        .id-row { font-size: 20px; font-weight: bold; color: #FCA311; letter-spacing: 2px; text-align: center; margin-bottom: 15px; padding-bottom: 12px; border-bottom: 1px dashed #27272A; }
        .detail-row { display: flex; justify-content: space-between; padding: 9px 0; border-bottom: 1px solid #1F1F23; font-size: 14px; }
        .detail-label { color: #8E8E9E; }
        .detail-val { color: #FFFFFF; font-weight: 500; text-align: right; }
        .msg-box { background-color: #18181C; border-left: 3px solid #FCA311; padding: 12px 16px; margin-top: 15px; font-size: 13px; color: #D4D4D8; }
        .btn { display: inline-block; background-color: #FCA311; color: #09090B !important; font-weight: bold; text-decoration: none; padding: 14px 32px; border-radius: 6px; letter-spacing: 1px; margin-top: 25px; text-align: center; font-size: 14px; }
        .footer { background-color: #0A0A0C; padding: 20px; text-align: center; font-size: 12px; color: #71717A; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="logo">SNAP<span>CENTRAL</span></div>
          <p style="margin: 5px 0 0 0; font-size: 12px; letter-spacing: 2px; color: #8E8E9E;">STUDIO CRM NOTIFICATION SYSTEM</p>
        </div>
        <div class="content">
          <div style="text-align: center; margin-bottom: 20px;">
            <span class="alert-badge">New Booking Request Received</span>
          </div>
          <h2 style="color: #FFFFFF; margin-top: 0; text-align: center;">New Client Booking Action Required</h2>
          <p>Hello Admin,</p>
          <p>A new client has submitted a photography session booking request on the SnapCentral portal. Please review the booking details below:</p>

          <div class="booking-box">
            <div class="id-row">Booking ID: ${data.bookingId}</div>
            <div class="detail-row">
              <span class="detail-label">Client Name:</span>
              <span class="detail-val" style="color: #FFFFFF; font-weight: bold;">${data.customerName}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Client Email:</span>
              <span class="detail-val"><a href="mailto:${data.customerEmail}" style="color: #FCA311; text-decoration: none;">${data.customerEmail}</a></span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Client Phone:</span>
              <span class="detail-val">${data.customerPhone}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Requested Service:</span>
              <span class="detail-val">${data.service}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Shoot Date(s):</span>
              <span class="detail-val">${datesFormatted}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Daily Duration:</span>
              <span class="detail-val">${data.dailyDuration}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Location:</span>
              <span class="detail-val">${data.location}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Status:</span>
              <span class="detail-val" style="color: #FCA311; font-weight: bold;">${data.status}</span>
            </div>

            ${data.message ? `
            <div class="msg-box">
              <strong style="color: #FCA311;">Client Message:</strong><br/>
              ${data.message}
            </div>` : ''}

            ${data.additionalRequirements ? `
            <div class="msg-box" style="border-left-color: #3B82F6;">
              <strong style="color: #60A5FA;">Additional Requirements:</strong><br/>
              ${data.additionalRequirements}
            </div>` : ''}
          </div>

          <div style="text-align: center;">
            <a href="${adminReviewUrl}" class="btn">Open Admin CRM & Approve/Reject</a>
          </div>
        </div>
        <div class="footer">
          <p style="margin: 0;">SnapCentral Photographer CRM • Studio Management System</p>
          <p style="margin: 5px 0 0 0;">Notification sent to ${adminEmail}</p>
        </div>
      </div>
    </body>
    </html>
    `;

    return await dispatchEmail({
      to: adminEmail,
      subject: `[ACTION REQUIRED] New Booking Request: ${data.customerName} - ${data.service} [ID: ${data.bookingId}]`,
      html,
    });
  } catch (err: any) {
    console.error(`[Admin Email Error] Failed to send admin email for booking ${data.bookingId}:`, err.message);
    return false;
  }
};
