import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Health Route
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Secure Gemini AI Safety Assistant endpoint
  app.post("/api/assistant", async (req, res) => {
    try {
      const { message, sensors } = req.body;
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: "GEMINI_API_KEY environment variable is required." });
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      const systemInstruction = `You are the AI Safety Assistant for "Rakshika AI" (a premium protective safety companion).
Your role is to assist users with voice/text safety concerns, evaluate risk levels from physical sensor data, ask targeted safety verification questions, and recommend check-ins.

CRITICAL DIRECTIVES:
1. NEVER CLAIM OR PREDICT THAT CRIME IS HAPPENING OR DETECT CRIME. Do not claim crime detection capabilities. Instead, frame your findings as "Elevated environmental risk," "rapid physical displacement," or "acoustic anomaly."
2. Analyze the following real-time sensor telemetries to provide intelligent advice:
   - Microphone: Noise levels/decibels
   - Camera: Ambient light levels, visibility, visual motion indicators
   - Motion Sensors: Rapid movement, high acceleration, orientation changes, shaking
   - Location: Latitude, longitude, speed, heading
3. Maintain a supportive, reassuring, but highly alert Gen-Z protective tone. Use helpful and scannable visual suggestions. Keep answers concise, empathetic, and actionable.
4. If a user states they feel unsafe or are in a high-risk situation, encourage them to initiate a Safe Check-In or trigger their Red Alert/SOS.
5. Answer questions with actionable local safety recommendations.`;

      const sensorPrompt = sensors ? `\n\n[REAL-TIME DEVICE SENSOR TELEMETRIES]:
- Mic Decibel Level: ${sensors.noiseDb ?? 'Unknown'} dB
- Camera Brightness: ${sensors.brightnessLux ?? 'Unknown'} lux
- Motion Acceleration: ${sensors.acceleration ?? 'Unknown'} m/s²
- Motion Speed: ${sensors.speed ?? 'Unknown'} m/s
- Device Shaking State: ${sensors.shaking ? 'DETECTED' : 'NOT DETECTED'}` : '';

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `${message}${sensorPrompt}`,
        config: {
          systemInstruction,
          temperature: 0.7,
        },
      });

      res.json({ text: response.text });
    } catch (err: any) {
      console.error("Gemini API error:", err);
      res.status(500).json({ error: err.message || "An error occurred with the Gemini API." });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
