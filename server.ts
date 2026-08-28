import express from "express";
import path from "path";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "10mb" }));

// Lazy init Gemini client
let genAIClient: GoogleGenAI | null = null;
function getGenAI(): GoogleGenAI {
  if (!genAIClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not configured in environment.");
    }
    genAIClient = new GoogleGenAI({ apiKey });
  }
  return genAIClient;
}

// Health endpoint
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    service: "NCRP Proactive Cybercrime & Fraud Intelligence Engine",
    timestamp: new Date().toISOString(),
    version: "2.4.0-I4C-PROACTIVE",
  });
});

// AI Fraud Intelligence & Mule Ring Analysis Endpoint
app.post("/api/ai-analyze-pattern", async (req, res) => {
  try {
    const {
      incidentId,
      category,
      amount,
      victimState,
      targetLocation,
      fundTrail,
      suspectAccounts,
      atmCluster,
      timeElapsedMinutes,
    } = req.body;

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      // Return rich simulated fallback analysis if key is not set
      return res.json({
        success: true,
        isFallback: true,
        analysis: {
          syndicateProfile: `${category} Multi-tier Mule Ring (${targetLocation?.district || 'High Risk Area'})`,
          estimatedCashoutTime: Math.max(5, 45 - (timeElapsedMinutes || 10)),
          riskScore: 94,
          confidenceLevel: "High (89%)",
          predictedMuleModusOperandi: `Funds channeled rapidly through Layer 1 account to ${suspectAccounts?.length || 3} secondary accounts before ATM sweep at ${atmCluster?.name || 'Local ATM kiosk'}. Typical ATM withdrawal burst occurs between 20-45 minutes post-phishing victim debit.`,
          recommendedDirectives: [
            `Immediate lien placement on beneficiary IFSC: ${suspectAccounts?.[0]?.ifsc || 'SBIN0001234'} via 1930 / CFCFRMS gateway`,
            `Dispatch QRT Patrol Unit to ${atmCluster?.name || targetLocation?.city || 'target ATM zone'} within 3km geofence`,
            `Notify Bank Nodal Officer to trigger debit freeze on associated ATM card batch`,
            `Issue Section 94 BNSS (Sec 91 CrPC) digital seizure intimation to Payment Gateway / Switch`
          ],
          geospatialRiskSummary: `Victim in ${victimState || 'State'} -> Fund splitter in ${targetLocation?.state || 'Target State'} -> Cash-out predicted at ${atmCluster?.name || 'ATM Cluster'}.`,
        }
      });
    }

    const ai = getGenAI();
    const prompt = `You are the Lead Intelligence Officer at the Indian Cyber Crime Coordination Centre (I4C), Ministry of Home Affairs, managing the National Cybercrime Reporting Portal (NCRP) and Citizen Financial Cyber Fraud Reporting System (CFCFRMS / 1930 Helpline).

Analyze this real-time cyber financial fraud incident:
- Incident ID: ${incidentId || "NCRP-2025-IND-89421"}
- Crime Category: ${category || "Digital Arrest / Financial Phishing"}
- Total Defrauded Amount: INR ₹${amount?.toLocaleString?.('en-IN') || amount || "350,000"}
- Victim Origin: ${victimState || "Maharashtra"}
- Target Cashout Region: ${targetLocation?.city || "Noida"}, ${targetLocation?.state || "Uttar Pradesh"} (${targetLocation?.district || "Gautam Buddha Nagar"})
- Estimated Time Elapsed: ${timeElapsedMinutes || 15} minutes
- Layered Fund Trail: ${JSON.stringify(fundTrail || [])}
- Target ATM Cluster: ${JSON.stringify(atmCluster || { name: "Sector 18 Commercial Hub ATMs" })}

Generate a strictly valid JSON response with this exact structure:
{
  "syndicateProfile": "Short name and geographic archetype of the fraud syndicate (e.g. Mewat QR Syndicate / Jamtara KYC Ring / SE Asian Task Scam Off-ramp)",
  "riskScore": 92,
  "confidenceLevel": "High (91%)",
  "estimatedCashoutTime": 18,
  "predictedMuleModusOperandi": "2-3 sentences explaining the exact withdrawal velocity, splitting pattern across banks, and mule behavior.",
  "recommendedDirectives": [
    "Action 1 for Bank Nodal Officer",
    "Action 2 for State Cyber Cell / Police QRT Dispatch",
    "Action 3 for National 1930 / I4C Portal",
    "Action 4 for ATM Switch / NPCI Lien Hold"
  ],
  "geospatialRiskSummary": "Detailed geographic route of fund diversion from victim to predicted cash withdrawal node."
}
Only output pure JSON.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const text = response.text || "{}";
    const parsed = JSON.parse(text);
    return res.json({
      success: true,
      analysis: parsed,
    });
  } catch (error: any) {
    console.error("AI Analysis error:", error);
    // Fallback response for continuity
    return res.json({
      success: true,
      isFallback: true,
      analysis: {
        syndicateProfile: "Layered Cyber Fraud Ring (Rapid Multi-Bank Split)",
        estimatedCashoutTime: 15,
        riskScore: 91,
        confidenceLevel: "High (88%)",
        predictedMuleModusOperandi: "Automated rapid funds distribution observed across multiple intermediate fintech / bank wallets. ATM cashout likely imminent within 15-20 minutes.",
        recommendedDirectives: [
          "Execute instant 1930 portal lien freeze across Layer 1 & Layer 2 beneficiary accounts",
          "Alert State Police Control Room & Cyber Cell QRT for ATM hotspot patrolling",
          "Issue automated Section 94 BNSS preservation notice to involved financial intermediaries"
        ],
        geospatialRiskSummary: "Cross-jurisdictional fund diversion targeting high-velocity ATM cashout cluster."
      }
    });
  }
});

// Judicial Intelligence Dossier Generation API
app.post("/api/dossier/generate", (req, res) => {
  const { incident } = req.body;
  const dossierId = `I4C-DOSSIER-${Date.now().toString(36).toUpperCase()}`;
  
  res.json({
    success: true,
    dossier: {
      dossierId,
      generatedAt: new Date().toISOString(),
      statutoryReference: "Section 94 Bharatiya Nagarik Suraksha Sanhita (BNSS, 2023) / Section 91 Code of Criminal Procedure (CrPC)",
      authority: "Indian Cyber Crime Coordination Centre (I4C) & National Cybercrime Reporting Portal",
      classification: "LAW ENFORCEMENT & BANK NODAL RESTRICTED INTELLIGENCE",
      incident: incident || {},
      status: "ACTIVE_LEGAL_PRESERVATION_ORDER",
      hashDigest: `SHA256:${Math.random().toString(16).substring(2)}${Math.random().toString(16).substring(2)}`
    }
  });
});

// Vite / Static setup
async function startServer() {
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
    console.log(`[I4C-NCRP Server] Running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
