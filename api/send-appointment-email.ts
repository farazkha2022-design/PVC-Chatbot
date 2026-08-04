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

  // 1. Read custom notification emails from environment variables
  const envNotificationEmail = process.env.NOTIFICATION_EMAIL || process.env.RECIPIENT_EMAIL || process.env.NOTIFICATION_EMAILS;
  if (envNotificationEmail) {
    envNotificationEmail.split(',').forEach((e) => {
      const trimmed = e.trim();
      if (trimmed && !targetEmails.includes(trimmed)) {
        targetEmails.unshift(trimmed);
      }
    });
  }

  // 2. Read custom recipient email from request body
  if (recipientEmail && typeof recipientEmail === 'string') {
    recipientEmail.split(',').forEach((e) => {
      const trimmed = e.trim();
      if (trimmed && !targetEmails.includes(trimmed)) {
        targetEmails.unshift(trimmed);
      }
    });
  }

  const subject = `🚨 NEW APPOINTMENT REQUEST: ${patient.fullName || 'Patient'} (${patient.phone || 'No phone'}) - Prime Vascular Care`;

  const userQuery = patient.reason || patient.symptoms || 'General Consultation Request';
  const emailRow = (patient.email && patient.email.trim() && patient.email !== 'Not provided')
    ? `<tr style="background: #ffffff;">
        <td style="padding: 10px; font-weight: bold; border-bottom: 1px solid #cbd5e1;">Email Address:</td>
        <td style="padding: 10px; border-bottom: 1px solid #cbd5e1;">${patient.email}</td>
      </tr>`
    : '';

  const dobRow = (patient.dob && patient.dob.trim())
    ? `<tr style="background: #f8fafc;">
        <td style="padding: 10px; font-weight: bold; border-bottom: 1px solid #cbd5e1;">Date of Birth (DOB):</td>
        <td style="padding: 10px; border-bottom: 1px solid #cbd5e1; font-weight: 500; color: #0f172a;">${patient.dob}</td>
      </tr>`
    : '';

  const locationRow = (patient.location && patient.location.trim())
    ? `<tr style="background: #ffffff;">
        <td style="padding: 10px; font-weight: bold; border-bottom: 1px solid #cbd5e1;">Location in U.S.:</td>
        <td style="padding: 10px; border-bottom: 1px solid #cbd5e1; font-weight: 500; color: #0f172a;">${patient.location}</td>
      </tr>`
    : '';

  const htmlContent = `
    <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f8fafc; color: #1e293b;">
      <div style="max-width: 600px; margin: 0 auto; background: #ffffff; padding: 24px; border-radius: 12px; border: 1px solid #e2e8f0;">
        <h2 style="color: #e13845; margin-top: 0;">Prime Vascular Care - ${patient.type === 'existing' ? 'Existing Patient Request' : 'New Appointment Request'}</h2>
        <p style="font-size: 14px; color: #64748b;">A patient request has been submitted through the PVC Virtual Assistant Chatbot.</p>
        
        <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
          <tr style="background: #f1f5f9;">
            <td style="padding: 10px; font-weight: bold; border-bottom: 1px solid #cbd5e1;">Patient Name:</td>
            <td style="padding: 10px; border-bottom: 1px solid #cbd5e1;">${patient.fullName || 'Not provided'}</td>
          </tr>
          <tr>
            <td style="padding: 10px; font-weight: bold; border-bottom: 1px solid #cbd5e1;">Phone Number:</td>
            <td style="padding: 10px; border-bottom: 1px solid #cbd5e1;"><a href="tel:${patient.phone}" style="color: #e13845; font-weight: bold;">${patient.phone || 'Not provided'}</a></td>
          </tr>
          ${locationRow}
          ${dobRow}
          ${emailRow}
          <tr style="background: #f1f5f9;">
            <td style="padding: 10px; font-weight: bold; border-bottom: 1px solid #cbd5e1;">Patient Status:</td>
            <td style="padding: 10px; border-bottom: 1px solid #cbd5e1;">${patient.patientType || (patient.type === 'existing' ? 'Existing Patient' : 'New Patient')}</td>
          </tr>
          <tr>
            <td style="padding: 10px; font-weight: bold; border-bottom: 1px solid #cbd5e1;">Patient Query / Requirement:</td>
            <td style="padding: 10px; border-bottom: 1px solid #cbd5e1; color: #0f172a; font-weight: 500;">${userQuery}</td>
          </tr>
        </table>
        <p style="font-size: 11px; color: #94a3b8; text-align: center; margin-top: 20px;">
          Sent to: ${targetEmails.join(', ')}
        </p>
      </div>
    </div>
  `;

  const logs: string[] = [];

  // METHOD 1: Resend API (HTTP API - Best for Vercel, no SMTP blocks)
  const resendApiKey = process.env.RESEND_API_KEY;
  if (resendApiKey && resendApiKey.trim()) {
    try {
      const resendResponse = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${resendApiKey.trim()}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM_EMAIL || 'Prime Vascular Care <onboarding@resend.dev>',
          to: targetEmails,
          subject,
          html: htmlContent,
        }),
      });
      const data = await resendResponse.json();
      if (resendResponse.ok) {
        console.log('[RESEND API SUCCESS] Email dispatched via Resend API');
        return res.status(200).json({ success: true, sent: true, method: 'resend_api', data });
      } else {
        logs.push(`Resend API error: ${JSON.stringify(data)}`);
      }
    } catch (rErr: any) {
      logs.push(`Resend API failed: ${rErr?.message || rErr}`);
    }
  }

  // METHOD 2: Web3Forms API (HTTP API - Free & Instant)
  const web3Key = process.env.WEB3FORMS_ACCESS_KEY;
  if (web3Key && web3Key.trim()) {
    try {
      const web3Res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: web3Key.trim(),
          subject,
          from_name: 'Prime Vascular Care Assistant',
          email: targetEmails[0],
          message: `New Patient Appointment Request:\nName: ${patient.fullName || 'Not provided'}\nPhone: ${patient.phone || 'Not provided'}\nLocation (U.S.): ${patient.location || 'Not provided'}\nEmail: ${patient.email || 'Not provided'}\nSymptoms: ${patient.symptoms || 'Vascular consultation'}\nInsurance: ${patient.insuranceProvider || 'Not specified'}\nPreferred Time: ${patient.preferredTime || 'Flexible'}\nTarget Recipients: ${targetEmails.join(', ')}`,
        }),
      });
      const web3Data = await web3Res.json();
      if (web3Data.success) {
        console.log('[WEB3FORMS SUCCESS] Dispatched via Web3Forms API');
        return res.status(200).json({ success: true, sent: true, method: 'web3forms' });
      } else {
        logs.push(`Web3Forms error: ${web3Data.message}`);
      }
    } catch (wErr: any) {
      logs.push(`Web3Forms API failed: ${wErr?.message || wErr}`);
    }
  }

  // METHOD 3: Nodemailer Direct SMTP (Gmail)
  const smtpUser = process.env.SMTP_USER || process.env.GMAIL_USER || 'primevascularsupport@gmail.com';
  const rawPass = process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD || 'funloomgvkdowcec';
  const smtpPass = rawPass ? rawPass.replace(/\s+/g, '') : '';

  if (smtpUser && smtpPass) {
    try {
      const transporter = nodemailer.createTransport(
        process.env.SMTP_HOST && !process.env.SMTP_HOST.includes('gmail.com')
          ? {
              host: process.env.SMTP_HOST,
              port: parseInt(process.env.SMTP_PORT || '587'),
              secure: process.env.SMTP_SECURE === 'true',
              auth: { user: smtpUser, pass: smtpPass },
            }
          : {
              service: 'gmail',
              auth: { user: smtpUser, pass: smtpPass },
            }
      );

      await transporter.sendMail({
        from: `"Prime Vascular Care" <${smtpUser}>`,
        to: targetEmails.join(', '),
        subject,
        html: htmlContent,
      });

      console.log(`[GMAIL SMTP SUCCESS] Direct email sent to ${targetEmails.join(', ')}`);
      return res.status(200).json({ success: true, sent: true, method: 'direct_gmail_smtp' });
    } catch (err: any) {
      const errMsg = `Nodemailer SMTP Error: ${err?.message || err}`;
      console.error(errMsg);
      logs.push(errMsg);
    }
  } else {
    logs.push('Nodemailer SMTP skipped: SMTP_PASS or GMAIL_APP_PASSWORD is not set.');
  }

  // If all methods failed
  return res.status(500).json({
    error: 'Email notification could not be dispatched via Gmail SMTP.',
    logs,
    hint: 'Important for Gmail: You MUST use a 16-character Google App Password (not your regular Gmail password) set as GMAIL_APP_PASSWORD or SMTP_PASS in Vercel Environment Variables. Generate one at https://myaccount.google.com/apppasswords after turning on 2-Step Verification.',
  });
}

