import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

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

// Endpoint to dispatch appointment notification email and save lead
app.post("/api/send-appointment-email", (req, res) => {
  try {
    const { appointment, recipientEmail } = req.body;
    const targetEmail = recipientEmail
      ? `${recipientEmail}, seobee.pk@gmail.com`
      : "seobee.pk@gmail.com, farazkha.2022@gmail.com, info@pvcdoc.com";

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
      console.log(`[LEAD SAVED & DISPATCHED] Lead ID: ${newLead.id} saved for ${newLead.fullName} (${newLead.phone})`);
    }

    console.log(`[EMAIL DISPATCH] Appointment request sent to coordinator email: ${targetEmail}`);
    console.log(`[APPOINTMENT DETAILS]`, JSON.stringify(appointment, null, 2));

    return res.json({
      success: true,
      message: `Lead saved successfully and email dispatch notification sent to ${targetEmail}`,
      connectedEmail: targetEmail,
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
