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
    'seobee.pk@gmail.com',
    'info@pvcdoc.com',
    'primevascularsupport@gmail.com',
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
            <td style="padding: 10px; border-bottom: 1px solid #cbd5e1;">${patient.type === 'new' ? 'New Patient' : patient.type === 'existing' ? 'Existing Patient' : (patient.patientType || 'New Patient')}</td>
          </tr>
          <tr style="background: #f1f5f9;">
            <td style="padding: 10px; font-weight: bold; border-bottom: 1px solid #cbd5e1;">Query / Requirement:</td>
            <td style="padding: 10px; border-bottom: 1px solid #cbd5e1;">${patient.reason || patient.symptoms || 'Vascular Consultation'}</td>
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

  let sentCount = 0;
  const sentTo: string[] = [];

  if (smtpUser && smtpPass) {
    // Attempt 1: Service Gmail
    try {
      const gmailTransporter = nodemailer.createTransport({
        service: 'gmail',
        auth: { user: smtpUser, pass: smtpPass },
        tls: { rejectUnauthorized: false },
      });

      for (const targetEmail of targetEmails) {
        if (!targetEmail || !targetEmail.includes('@')) continue;
        try {
          await gmailTransporter.sendMail({
            from: `"Prime Vascular Care" <${smtpUser}>`,
            to: targetEmail.trim(),
            subject,
            html: htmlContent,
          });
          console.log(`[GMAIL SERVICE SUCCESS] Direct email sent to ${targetEmail}`);
          sentCount++;
          sentTo.push(targetEmail);
        } catch (indErr: any) {
          console.error(`Gmail service error for ${targetEmail}:`, indErr?.message || indErr);
        }
      }

      if (sentCount > 0) {
        return res.status(200).json({ success: true, sent: true, method: 'direct_gmail_service', sentTo });
      }
    } catch (errGmail: any) {
      console.warn('Gmail service error:', errGmail?.message || errGmail);
    }

    // Attempt 2: Port 465 SSL
    try {
      const transporter465 = nodemailer.createTransport({
        host: 'smtp.gmail.com',
        port: 465,
        secure: true,
        auth: { user: smtpUser, pass: smtpPass },
        tls: { rejectUnauthorized: false },
      });

      for (const targetEmail of targetEmails) {
        if (!targetEmail || !targetEmail.includes('@') || sentTo.includes(targetEmail)) continue;
        try {
          await transporter465.sendMail({
            from: `"Prime Vascular Care" <${smtpUser}>`,
            to: targetEmail.trim(),
            subject,
            html: htmlContent,
          });
          console.log(`[GMAIL SMTP 465 SUCCESS] Direct email sent to ${targetEmail}`);
          sentCount++;
          sentTo.push(targetEmail);
        } catch (indErr: any) {
          console.error(`Gmail SMTP 465 error for ${targetEmail}:`, indErr?.message || indErr);
        }
      }

      if (sentCount > 0) {
        return res.status(200).json({ success: true, sent: true, method: 'direct_gmail_smtp_465', sentTo });
      }
    } catch (err465: any) {
      console.warn('Gmail SMTP 465 error:', err465?.message || err465);
    }

    // Attempt 3: Port 587 TLS
    try {
      const transporter587 = nodemailer.createTransport({
        host: 'smtp.gmail.com',
        port: 587,
        secure: false,
        auth: { user: smtpUser, pass: smtpPass },
        tls: { rejectUnauthorized: false },
      });

      for (const targetEmail of targetEmails) {
        if (!targetEmail || !targetEmail.includes('@') || sentTo.includes(targetEmail)) continue;
        try {
          await transporter587.sendMail({
            from: `"Prime Vascular Care" <${smtpUser}>`,
            to: targetEmail.trim(),
            subject,
            html: htmlContent,
          });
          console.log(`[GMAIL SMTP 587 SUCCESS] Direct email sent to ${targetEmail}`);
          sentCount++;
          sentTo.push(targetEmail);
        } catch (indErr: any) {
          console.error(`Gmail SMTP 587 error for ${targetEmail}:`, indErr?.message || indErr);
        }
      }

      if (sentCount > 0) {
        return res.status(200).json({ success: true, sent: true, method: 'direct_gmail_smtp_587', sentTo });
      }
    } catch (err587: any) {
      console.error('Gmail SMTP 587 error:', err587?.message || err587);
    }
  }

  // Fallback FormSubmit
  try {
    for (const email of targetEmails) {
      await fetch(`https://formsubmit.co/ajax/${email}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          _subject: subject,
          _captcha: 'false',
          _template: 'table',
          Patient_Name: patient.fullName || 'Not provided',
          Phone: patient.phone || 'Not provided',
          Patient_Status: patient.type === 'new' ? 'New Patient' : 'Existing Patient',
          Query_Requirement: patient.reason || patient.symptoms || 'Vascular consultation',
          Insurance: patient.insuranceProvider || 'Not specified',
        }),
      });
    }
    return res.status(200).json({ success: true, sent: true, method: 'formsubmit' });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Failed to send email' });
  }
}
