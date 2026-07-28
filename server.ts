import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import nodemailer from "nodemailer";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

// Enable CORS for external iframe & embed requests
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, Authorization");
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  if (req.method === "OPTIONS") {
    return res.sendStatus(200);
  }
  next();
});

app.use(express.json());

// Initialize Gemini Client
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;
if (apiKey) {
  ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Crisis safety keyword checker
function containsCrisisKeywords(text: string): boolean {
  const lower = text.toLowerCase();
  const keywords = [
    "emergency",
    "self-harm",
    "self harm",
    "suicide",
    "kill myself",
    "hurt myself",
    "end my life",
    "want to die",
    "immediate danger",
    "crisis",
    "overdose",
  ];
  return keywords.some((kw) => lower.includes(kw));
}

const EMERGENCY_NOTICE =
  "If you are experiencing an emergency, please call 911 or the Impact Crisis Line at (480) 784-1500.";

// API Endpoint for questions / Q&A
app.post("/api/chat", async (req, res) => {
  try {
    const { message, patientName, previousWorkflowStep } = req.body;

    if (!message || typeof message !== "string") {
      return res.status(400).json({ error: "Message is required." });
    }

    // Safety check first
    if (containsCrisisKeywords(message)) {
      return res.json({
        reply: `${EMERGENCY_NOTICE}\n\nPlease take care of yourself. We are here to help once you are in a safe position.`,
        isEmergency: true,
      });
    }

    if (!ai) {
      // Fallback response if API key is not configured in environment
      return res.json({
        reply: `Thank you for asking! Prime Vascular Care provides specialized limb salvage, dialysis access, and endovascular procedures from Monday-Thursday 9am-5pm and Friday 9am-1pm. Our patient coordinator will reach out to you at 571-631-7488. ${
          patientName ? `How else can I help you, ${patientName}?` : ""
        }`,
      });
    }

    const systemInstruction = `You are Emily, the warm, friendly, and professional virtual assistant for Prime Vascular Care.
Practice Details:
- Practice Name: Prime Vascular Care
- Phone: 571-631-7488
- Hours: Monday to Thursday: 9:00 AM - 5:00 PM, Friday: 9:00 AM - 1:00 PM
- Services: Limb Salvage, Dialysis Access Management, Aneurysmal Repair, Endovascular & Vein Care.
- Emergency info: Call 911 for medical emergencies.

Guidelines:
- Answer the user's question clearly, warmly, and concisely (2-4 sentences max).
- Use the user's name (${patientName || "there"}) if known.
- Be helpful and reassuring.
- Do not provide direct medical diagnoses.
- End by reassuring them that our team will reach out to them on their phone number as soon as possible.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: message,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    let replyText = response.text?.trim() || "Thank you for asking! How else can I assist you today?";

    // Double check emergency response safety
    if (containsCrisisKeywords(replyText) || containsCrisisKeywords(message)) {
      if (!replyText.includes("(480) 784-1500")) {
        replyText += `\n\n${EMERGENCY_NOTICE}`;
      }
    }

    res.json({ reply: replyText });
  } catch (err: any) {
    console.error("Error in /api/chat:", err);
    res.status(500).json({
      reply:
        "Thank you for asking! Simply Psychology offers Individual, General, and Social Therapy with sessions available Monday through Friday. If you have any specific requirements, our patient coordinator will be glad to assist you.",
    });
  }
});

// In-memory lead database
interface SavedLead {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  patientType?: string;
  symptoms?: string;
  insurance?: string;
  preferredTime?: string;
  createdAt: string;
}

const savedLeadsDatabase: SavedLead[] = [];

// Endpoint to fetch saved leads
app.get("/api/leads", (req, res) => {
  res.json({ success: true, count: savedLeadsDatabase.length, leads: savedLeadsDatabase });
});

// In-memory runtime SMTP and Web3Forms settings
let runtimeSmtpConfig = {
  user: process.env.SMTP_USER || process.env.GMAIL_USER || "primevascularsupport@gmail.com",
  pass: (process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD || "funloomgvkdowcec").replace(/\s+/g, ""),
  web3Key: process.env.WEB3FORMS_ACCESS_KEY || "",
};

// Endpoint to update SMTP / Email settings dynamically
app.post("/api/smtp-config", (req, res) => {
  const { user, pass, web3Key } = req.body;
  if (user && typeof user === "string") runtimeSmtpConfig.user = user.trim();
  if (pass !== undefined && typeof pass === "string") runtimeSmtpConfig.pass = pass.trim().replace(/\s+/g, "");
  if (web3Key !== undefined && typeof web3Key === "string") runtimeSmtpConfig.web3Key = web3Key.trim();

  console.log(`[SMTP CONFIG UPDATED] User: ${runtimeSmtpConfig.user}, Pass configured: ${Boolean(runtimeSmtpConfig.pass)}, Web3Key configured: ${Boolean(runtimeSmtpConfig.web3Key)}`);

  return res.json({
    success: true,
    message: "Email dispatch settings updated successfully!",
    config: {
      user: runtimeSmtpConfig.user,
      hasPass: Boolean(runtimeSmtpConfig.pass),
      hasWeb3Key: Boolean(runtimeSmtpConfig.web3Key),
    },
  });
});

app.get("/api/smtp-config", (req, res) => {
  return res.json({
    user: runtimeSmtpConfig.user,
    hasPass: Boolean(runtimeSmtpConfig.pass),
    hasWeb3Key: Boolean(runtimeSmtpConfig.web3Key),
  });
});

// Helper to send real emails via SMTP or Web3Forms
async function sendEmailNotification(targetEmails: string[], appointment: any) {
  const patient = appointment?.patient || {};
  const subject = `🚨 NEW APPOINTMENT REQUEST: ${patient.fullName || "Patient"} (${patient.phone || "No phone"}) - Prime Vascular Care`;
  const htmlContent = `
    <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f8fafc; color: #1e293b;">
      <div style="max-width: 600px; margin: 0 auto; background: #ffffff; padding: 24px; border-radius: 12px; border: 1px solid #e2e8f0;">
        <h2 style="color: #e13845; margin-top: 0;">Prime Vascular Care - New Appointment Request</h2>
        <p style="font-size: 14px; color: #64748b;">A new patient request has been submitted through the PVC Virtual Assistant Chatbot.</p>
        
        <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
          <tr style="background: #f1f5f9;">
            <td style="padding: 10px; font-weight: bold; border-bottom: 1px solid #cbd5e1;">Patient Name:</td>
            <td style="padding: 10px; border-bottom: 1px solid #cbd5e1;">${patient.fullName || "Not provided"}</td>
          </tr>
          <tr>
            <td style="padding: 10px; font-weight: bold; border-bottom: 1px solid #cbd5e1;">Phone Number:</td>
            <td style="padding: 10px; border-bottom: 1px solid #cbd5e1;"><a href="tel:${patient.phone}" style="color: #e13845; font-weight: bold;">${patient.phone || "Not provided"}</a></td>
          </tr>
          <tr style="background: #f1f5f9;">
            <td style="padding: 10px; font-weight: bold; border-bottom: 1px solid #cbd5e1;">Email Address:</td>
            <td style="padding: 10px; border-bottom: 1px solid #cbd5e1;">${patient.email || "Not provided"}</td>
          </tr>
          <tr>
            <td style="padding: 10px; font-weight: bold; border-bottom: 1px solid #cbd5e1;">Patient Status:</td>
            <td style="padding: 10px; border-bottom: 1px solid #cbd5e1;">${patient.patientType || "New Patient"}</td>
          </tr>
          <tr style="background: #f1f5f9;">
            <td style="padding: 10px; font-weight: bold; border-bottom: 1px solid #cbd5e1;">Main Concern / Symptoms:</td>
            <td style="padding: 10px; border-bottom: 1px solid #cbd5e1;">${patient.symptoms || "Vascular Consultation"}</td>
          </tr>
          <tr>
            <td style="padding: 10px; font-weight: bold; border-bottom: 1px solid #cbd5e1;">Insurance Provider:</td>
            <td style="padding: 10px; border-bottom: 1px solid #cbd5e1;">${patient.insuranceProvider || "Not specified"}</td>
          </tr>
          <tr style="background: #f1f5f9;">
            <td style="padding: 10px; font-weight: bold; border-bottom: 1px solid #cbd5e1;">Preferred Time:</td>
            <td style="padding: 10px; border-bottom: 1px solid #cbd5e1;">${patient.preferredTime || "Flexible"}</td>
          </tr>
        </table>

        <p style="font-size: 12px; color: #94a3b8; text-align: center; margin-top: 30px;">
          Prime Vascular Care Medical Assistant Notification System
        </p>
      </div>
    </div>
  `;

  const logs: string[] = [];

  // 1. SMTP Transporter (Gmail App Password)
  const smtpUser = runtimeSmtpConfig.user || process.env.SMTP_USER || "primevascularsupport@gmail.com";
  const smtpPass = (runtimeSmtpConfig.pass || process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD || "funloomgvkdowcec").replace(/\s+/g, "");

  if (smtpUser && smtpPass) {
    let sentCount = 0;
    const sentTo: string[] = [];

    // Attempt 1: Nodemailer with service: 'gmail'
    try {
      const gmailTransporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
        tls: {
          rejectUnauthorized: false,
        },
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
          console.log(`[GMAIL SERVICE SUCCESS] Sent email directly to ${targetEmail}`);
          sentCount++;
          sentTo.push(targetEmail);
        } catch (indErr: any) {
          console.error(`[GMAIL SERVICE ERROR for ${targetEmail}]`, indErr?.message || indErr);
          logs.push(`Gmail service error for ${targetEmail}: ${indErr?.message || indErr}`);
        }
      }

      if (sentCount > 0) {
        return { sent: true, method: "gmail_service", details: `Sent via Gmail service to ${sentTo.join(", ")}` };
      }
    } catch (errGmail: any) {
      console.warn("[GMAIL SERVICE WARN]", errGmail?.message || errGmail);
      logs.push(`Gmail service transporter failed: ${errGmail?.message || errGmail}`);
    }

    // Attempt 2: Port 465 SSL
    try {
      const transporter465 = nodemailer.createTransport({
        host: "smtp.gmail.com",
        port: 465,
        secure: true,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
        tls: {
          rejectUnauthorized: false,
        },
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
          console.log(`[SMTP 465 SUCCESS] Sent email directly to ${targetEmail}`);
          sentCount++;
          sentTo.push(targetEmail);
        } catch (indErr: any) {
          console.error(`[SMTP 465 ERROR for ${targetEmail}]`, indErr?.message || indErr);
          logs.push(`SMTP 465 error for ${targetEmail}: ${indErr?.message || indErr}`);
        }
      }

      if (sentCount > 0) {
        return { sent: true, method: "smtp_465", details: `Sent via SMTP 465 to ${sentTo.join(", ")}` };
      }
    } catch (err465: any) {
      console.warn("[SMTP 465 WARN]", err465?.message || err465);
      logs.push(`SMTP 465 failed: ${err465?.message || err465}`);
    }

    // Attempt 3: Port 587 TLS
    try {
      const transporter587 = nodemailer.createTransport({
        host: "smtp.gmail.com",
        port: 587,
        secure: false,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
        tls: {
          rejectUnauthorized: false,
        },
      });

      await transporter587.sendMail({
        from: `"Prime Vascular Care" <${smtpUser}>`,
        to: targetEmails.join(", "),
        subject,
        html: htmlContent,
      });
      console.log(`[SMTP 587 SUCCESS] Sent email directly via Nodemailer to ${targetEmails.join(", ")}`);
      return { sent: true, method: "smtp_587", details: `Sent via SMTP port 587 to ${targetEmails.join(", ")}` };
    } catch (err587: any) {
      console.error("[SMTP 587 ERROR]", err587?.message || err587);
      logs.push(`SMTP 587 failed: ${err587?.message || err587}`);
    }
  } else {
    logs.push("Nodemailer SMTP skipped: GMAIL_APP_PASSWORD / SMTP_PASS is not set.");
  }

  // 2. FormSubmit backup dispatch
  try {
    let anySent = false;
    let formSubmitDetails = "";
    for (const email of targetEmails) {
      if (!email.includes("@")) continue;
      const fsResp = await fetch(`https://formsubmit.co/ajax/${email.trim()}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
        },
        body: JSON.stringify({
          _subject: subject,
          _captcha: "false",
          _template: "table",
          Patient_Name: patient.fullName || "Not provided",
          Phone: patient.phone || "Not provided",
          Patient_Status: patient.type === "new" ? "New Patient" : "Existing Patient",
          Query_Requirement: patient.reason || patient.symptoms || "Vascular consultation",
          Insurance: patient.insuranceProvider || "Not specified",
        }),
      });
      const fsData = await fsResp.json();
      console.log(`[FORMSUBMIT RESULT for ${email}]`, fsData);
      formSubmitDetails += `${email}: ${fsData.message || JSON.stringify(fsData)}; `;
      if (fsData.success === "true" || fsData.success === true || fsData.message) {
        anySent = true;
      }
    }
    if (anySent) {
      return { sent: true, method: "formsubmit", details: formSubmitDetails };
    }
  } catch (err: any) {
    logs.push(`FormSubmit error: ${err?.message || err}`);
  }

  return { sent: false, method: "none", logs };
}

// Endpoint to dispatch appointment notification email and save lead
app.post("/api/send-appointment-email", async (req, res) => {
  try {
    const { appointment, recipientEmail } = req.body;
    const targetEmailsList = [
      "primevascularsupport@gmail.com",
      "seobee.pk@gmail.com",
      "info@pvcdoc.com",
    ];
    if (recipientEmail && typeof recipientEmail === "string") {
      recipientEmail.split(",").forEach((e) => {
        const trimmed = e.trim();
        if (trimmed && !targetEmailsList.includes(trimmed)) {
          targetEmailsList.unshift(trimmed);
        }
      });
    }

    let savedLeadInfo: SavedLead | null = null;
    if (appointment && appointment.patient) {
      const newLead: SavedLead = {
        id: appointment.id || `lead_${Date.now()}`,
        fullName: appointment.patient.fullName || "Unknown",
        phone: appointment.patient.phone || "Not Provided",
        email: appointment.patient.email || "Not Provided",
        patientType: appointment.patient.patientType || "New Patient",
        symptoms: appointment.patient.symptoms || "Vascular consultation",
        insurance: appointment.patient.insuranceProvider || "Not specified",
        preferredTime: appointment.patient.preferredTime || "Flexible",
        createdAt: new Date().toISOString(),
      };

      savedLeadsDatabase.unshift(newLead);
      savedLeadInfo = newLead;
      console.log(`[LEAD SAVED & DISPATCHED] Lead ID: ${newLead.id} saved for ${newLead.fullName} (${newLead.phone})`);
    }

    // Dispatch email asynchronously
    const dispatchResult = await sendEmailNotification(targetEmailsList, appointment);

    console.log(`[EMAIL DISPATCH] Appointment request targeted to: ${targetEmailsList.join(", ")}`);
    console.log(`[APPOINTMENT DETAILS]`, JSON.stringify(appointment, null, 2));

    return res.json({
      success: true,
      message: dispatchResult.sent
        ? `Email successfully sent to ${targetEmailsList.join(", ")}!`
        : `Submission saved to Leads Database for ${targetEmailsList.join(", ")}`,
      emailSent: dispatchResult.sent,
      dispatchMethod: dispatchResult.method,
      connectedEmails: targetEmailsList,
      timestamp: new Date().toISOString(),
      savedLeadCount: savedLeadsDatabase.length,
    });
  } catch (err: any) {
    console.error("Error dispatching email notification:", err);
    return res.status(500).json({ error: "Failed to dispatch email notification." });
  }
});

// Vite server in dev or static serving in prod
async function setupVite() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Simply Psychology Emily Assistant Server running on http://localhost:${PORT}`);
  });
}

setupVite();
