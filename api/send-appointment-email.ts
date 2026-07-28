import type { Request, Response } from 'express';
import nodemailer from 'nodemailer';

export default async function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { appointment, recipientEmail } = req.body || {};
  const patient = appointment?.patient || {};

  const targetEmails = [
    'primevascularsupport@gmail.com',
    'seobee.pk@gmail.com',
    'info@pvcdoc.com',
  ];

  if (recipientEmail && typeof recipientEmail === 'string') {
    recipientEmail.split(',').forEach((e) => {
      const trimmed = e.trim();
      if (trimmed && !targetEmails.includes(trimmed)) {
        targetEmails.unshift(trimmed);
      }
    });
  }

  const subject = `🚨 NEW APPOINTMENT REQUEST: ${patient.fullName || 'Patient'} (${patient.phone || 'No phone'}) - Prime Vascular Care`;

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f8fafc; color: #1e293b;">
      <div style="max-width: 600px; margin: 0 auto; background: #ffffff; padding: 24px; border-radius: 12px; border: 1px solid #e2e8f0;">
        <h2 style="color: #e13845; margin-top: 0;">Prime Vascular Care - New Appointment Request</h2>
        <p style="font-size: 14px; color: #64748b;">A new patient request has been submitted through the PVC Virtual Assistant Chatbot.</p>
        
        <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
          <tr style="background: #f1f5f9;">
            <td style="padding: 10px; font-weight: bold; border-bottom: 1px solid #cbd5e1;">Patient Name:</td>
            <td style="padding: 10px; border-bottom: 1px solid #cbd5e1;">${patient.fullName || 'Not provided'}</td>
          </tr>
          <tr>
            <td style="padding: 10px; font-weight: bold; border-bottom: 1px solid #cbd5e1;">Phone Number:</td>
            <td style="padding: 10px; border-bottom: 1px solid #cbd5e1;"><a href="tel:${patient.phone}" style="color: #e13845; font-weight: bold;">${patient.phone || 'Not provided'}</a></td>
          </tr>
          <tr style="background: #f1f5f9;">
            <td style="padding: 10px; font-weight: bold; border-bottom: 1px solid #cbd5e1;">Email Address:</td>
            <td style="padding: 10px; border-bottom: 1px solid #cbd5e1;">${patient.email || 'Not provided'}</td>
          </tr>
          <tr>
            <td style="padding: 10px; font-weight: bold; border-bottom: 1px solid #cbd5e1;">Patient Status:</td>
            <td style="padding: 10px; border-bottom: 1px solid #cbd5e1;">${patient.patientType || 'New Patient'}</td>
          </tr>
          <tr style="background: #f1f5f9;">
            <td style="padding: 10px; font-weight: bold; border-bottom: 1px solid #cbd5e1;">Main Concern / Symptoms:</td>
            <td style="padding: 10px; border-bottom: 1px solid #cbd5e1;">${patient.symptoms || 'Vascular Consultation'}</td>
          </tr>
          <tr>
            <td style="padding: 10px; font-weight: bold; border-bottom: 1px solid #cbd5e1;">Insurance Provider:</td>
            <td style="padding: 10px; border-bottom: 1px solid #cbd5e1;">${patient.insuranceProvider || 'Not specified'}</td>
          </tr>
          <tr style="background: #f1f5f9;">
            <td style="padding: 10px; font-weight: bold; border-bottom: 1px solid #cbd5e1;">Preferred Time:</td>
            <td style="padding: 10px; border-bottom: 1px solid #cbd5e1;">${patient.preferredTime || 'Flexible'}</td>
          </tr>
        </table>
      </div>
    </div>
  `;

  // Direct Gmail Nodemailer SMTP
  const smtpUser = process.env.SMTP_USER || process.env.GMAIL_USER || 'primevascularsupport@gmail.com';
  const smtpPass = (process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD || 'funloomgvkdowcec').replace(/\s+/g, '');

  if (!smtpPass) {
    return res.status(500).json({
      error: 'Gmail App Password is not configured. Please set GMAIL_APP_PASSWORD in Vercel Environment Variables.',
    });
  }

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: false,
      auth: { user: smtpUser, pass: smtpPass },
    });

    await transporter.sendMail({
      from: `"Prime Vascular Care" <${smtpUser}>`,
      to: targetEmails.join(', '),
      subject,
      html: htmlContent,
    });

    console.log(`[GMAIL SMTP SUCCESS] Direct email sent to ${targetEmails.join(', ')}`);
    return res.status(200).json({ success: true, sent: true, method: 'direct_gmail_smtp' });
  } catch (err: any) {
    console.error('Direct Gmail SMTP Error:', err);
    return res.status(500).json({ error: err?.message || 'Failed to send direct Gmail email' });
  }
}
