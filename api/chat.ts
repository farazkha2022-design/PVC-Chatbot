import { GoogleGenAI } from '@google/genai';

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

  const { message, patientName } = req.body || {};
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return res.status(200).json({
      reply: `Thank you for asking! Prime Vascular Care provides specialized limb salvage, dialysis access, and endovascular procedures from Monday-Thursday 9am-5pm and Friday 9am-1pm. Our patient coordinator will reach out to you at 571-631-7488. ${patientName ? `How else can I help you, ${patientName}?` : ''}`,
    });
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const systemInstruction = `You are Emily, the warm, friendly, and professional virtual assistant for Prime Vascular Care.
Practice Details:
- Practice Name: Prime Vascular Care
- Phone: 571-631-7488
- Hours: Monday to Thursday: 9:00 AM - 5:00 PM, Friday: 9:00 AM - 1:00 PM
- Services: Limb Salvage, Dialysis Access Management, Aneurysmal Repair, Endovascular & Vein Care.
- Emergency info: Call 911 for medical emergencies.

Guidelines:
- Answer the user's question clearly, warmly, and concisely (2-4 sentences max).
- Use the user's name (${patientName || 'there'}) if known.
- Be helpful and reassuring.
- Do not provide direct medical diagnoses.
- End by reassuring them that our team will reach out to them on their phone number as soon as possible.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: message,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    return res.status(200).json({ reply: response.text?.trim() || 'Thank you for asking! How else can I assist you today?' });
  } catch (err) {
    return res.status(200).json({
      reply: 'Thank you for asking! Prime Vascular Care offers specialized vascular consultations Monday through Friday. Our patient coordinator will reach out to you directly.',
    });
  }
}
