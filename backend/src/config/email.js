import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || '587', 10),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export const sendEmail = async ({ to, subject, html, text }) => {
  const mailOptions = {
    from: process.env.EMAIL_FROM || 'SmartTag <noreply@smarttag.app>',
    to,
    subject,
    html,
    text: text || html.replace(/<[^>]*>/g, ''),
  };

  await transporter.sendMail(mailOptions);
};

export const emailTemplates = {
  verifyEmail: (name, token) => ({
    subject: 'Verify Your SmartTag Email',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">Welcome to SmartTag, ${name}!</h2>
        <p>Please verify your email address by clicking the button below:</p>
        <a href="${process.env.CLIENT_URL}/verify-email/${token}" 
           style="display: inline-block; background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">
          Verify Email
        </a>
        <p style="margin-top: 20px; color: #666;">This link expires in 24 hours.</p>
      </div>
    `,
  }),

  resetPassword: (name, token) => ({
    subject: 'Reset Your SmartTag Password',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">Password Reset Request</h2>
        <p>Hi ${name}, click the button below to reset your password:</p>
        <a href="${process.env.CLIENT_URL}/reset-password/${token}" 
           style="display: inline-block; background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">
          Reset Password
        </a>
        <p style="margin-top: 20px; color: #666;">This link expires in 1 hour. If you didn't request this, ignore this email.</p>
      </div>
    `,
  }),

  otpEmail: (name, otp) => ({
    subject: 'SmartTag Two-Factor Authentication Code',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">Your OTP Code</h2>
        <p>Hi ${name}, your two-factor authentication code is:</p>
        <div style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #2563eb; padding: 20px; background: #f0f9ff; border-radius: 8px; text-align: center;">
          ${otp}
        </div>
        <p style="color: #666;">This code expires in 10 minutes.</p>
      </div>
    `,
  }),

  newMessage: (ownerName, category, vehicleNumber) => ({
    subject: `New SmartTag Message - ${category}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">New Message for ${vehicleNumber}</h2>
        <p>Hi ${ownerName}, someone sent you an anonymous message regarding your vehicle.</p>
        <p><strong>Category:</strong> ${category}</p>
        <a href="${process.env.CLIENT_URL}/dashboard/messages" 
           style="display: inline-block; background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">
          View Message
        </a>
      </div>
    `,
  }),

  emergencyAlert: (ownerName, vehicleNumber, location) => ({
    subject: `🚨 EMERGENCY Alert - ${vehicleNumber}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 2px solid #ef4444; padding: 20px;">
        <h2 style="color: #ef4444;">Emergency Alert!</h2>
        <p>Hi ${ownerName}, an emergency message was sent regarding your vehicle <strong>${vehicleNumber}</strong>.</p>
        ${location ? `<p><strong>Location:</strong> ${location}</p>` : ''}
        <a href="${process.env.CLIENT_URL}/dashboard/messages" 
           style="display: inline-block; background: #ef4444; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px;">
          View Emergency Message
        </a>
      </div>
    `,
  }),
};

export default transporter;
