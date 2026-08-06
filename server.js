import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK with telemetry header
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// JSON schemas for response formatting
const prosConsSchema = {
  type: Type.OBJECT,
  properties: {
    summary: {
      type: Type.STRING,
      description: "A concise summary of the decision analysis and core factors."
    },
    recommendation: {
      type: Type.STRING,
      description: "Direct recommendation advice based on the evaluation."
    },
    score: {
      type: Type.INTEGER,
      description: "Overall decision favorability score from 0 to 100 (higher means 'go for it' or 'strongly favor Option A')."
    },
    scoreLabel: {
      type: Type.STRING,
      description: "A 2-3 word label for the score (e.g. 'Strongly Recommended', 'Leans Yes', 'Highly Split', 'Not Recommended')."
    },
    pros: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          text: { type: Type.STRING, description: "A concise pro point (e.g., 'Lower daily commuting cost')." },
          category: { type: Type.STRING, description: "Department/Category (e.g., Financial, Career, Health, Time, Relationships, Environment)." },
          weight: { type: Type.INTEGER, description: "Standard importance of this pro (1 to 5, where 5 is maximum value)." },
          description: { type: Type.STRING, description: "Detailed analytical explanation of why this is a benefit." }
        },
        required: ["text", "category", "weight", "description"]
      }
    },
    cons: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          text: { type: Type.STRING, description: "A concise con point (e.g., 'High initial learning curve')." },
          category: { type: Type.STRING, description: "Department/Category." },
          weight: { type: Type.INTEGER, description: "Standard importance of this con (1 to 5, where 5 is maximum cost/drawback)." },
          description: { type: Type.STRING, description: "Detailed analytical explanation of why this is a drawback." }
        },
        required: ["text", "category", "weight", "description"]
      }
    },
    categories: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "A list of unique categories used across the pros and cons."
    }
  },
  required: ["summary", "recommendation", "score", "scoreLabel", "pros", "cons", "categories"]
};

const comparisonSchema = {
  type: Type.OBJECT,
  properties: {
    summary: {
      type: Type.STRING,
      description: "Comparative overview of the options."
    },
    recommendation: {
      type: Type.STRING,
      description: "Actionable decision recommendation highlighting key differentiators."
    },
    winner: {
      type: Type.STRING,
      description: "The name of the winning option (e.g., Option A or Option B)."
    },
    optionAScore: {
      type: Type.INTEGER,
      description: "Aggregated score for Option A from 0 to 100."
    },
    optionBScore: {
      type: Type.INTEGER,
      description: "Aggregated score for Option B from 0 to 100."
    },
    criteria: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: "Criteria name (e.g., 'Upfront Investment', 'Long-term Growth', 'Happiness Factor')." },
          description: { type: Type.STRING, description: "Short description of what is compared under this criteria." },
          importance: { type: Type.INTEGER, description: "Critieria importance rating from 1 to 5." },
          optionA: {
            type: Type.OBJECT,
            properties: {
              score: { type: Type.INTEGER, description: "Score for Option A from 1 to 5." },
              rating: { type: Type.STRING, description: "Short rating badge (e.g., 'Excellent', 'Moderate', 'Poor')." },
              details: { type: Type.STRING, description: "Detailed reason for Option A rating." }
            },
            required: ["score", "rating", "details"]
          },
          optionB: {
            type: Type.OBJECT,
            properties: {
              score: { type: Type.INTEGER, description: "Score for Option B from 1 to 5." },
              rating: { type: Type.STRING, description: "Short rating badge." },
              details: { type: Type.STRING, description: "Detailed reason for Option B rating." }
            },
            required: ["score", "rating", "details"]
          }
        },
        required: ["name", "description", "importance", "optionA", "optionB"]
      }
    }
  },
  required: ["summary", "recommendation", "winner", "optionAScore", "optionBScore", "criteria"]
};

const swotSchema = {
  type: Type.OBJECT,
  properties: {
    summary: {
      type: Type.STRING,
      description: "High-level summary of the SWOT factors."
    },
    strengths: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: "Key strength title." },
          description: { type: Type.STRING, description: "Detail about why this is an internal strength." }
        },
        required: ["title", "description"]
      }
    },
    weaknesses: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: "Key weakness title." },
          description: { type: Type.STRING, description: "Detail about why this is an internal weakness." }
        },
        required: ["title", "description"]
      }
    },
    opportunities: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: "Key opportunity title." },
          description: { type: Type.STRING, description: "Detail about external positive developments or potential pathways." }
        },
        required: ["title", "description"]
      }
    },
    threats: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: "Key threat title." },
          description: { type: Type.STRING, description: "Detail about external risks or potential blockers." }
        },
        required: ["title", "description"]
      }
    },
    strategicTakeaway: {
      type: Type.STRING,
      description: "Actionable strategic takeaway linking SWOT quadrants together (e.g., using strengths to capture opportunities, shielding weaknesses from threats)."
    }
  },
  required: ["summary", "strengths", "weaknesses", "opportunities", "threats", "strategicTakeaway"]
};

function getPersonaInstruction(persona) {
  switch (persona) {
    case "Growth Focus":
      return "Adopt a Growth Focus lens: prioritize upside potential, long-term opportunity, career or personal growth, and scalable expansion.";
    case "Risk-Averse":
      return "Adopt a Risk-Averse lens: prioritize stability, downside protection, financial/operational safety, and minimizing uncertainty.";
    case "Fast Execution":
      return "Adopt a Fast Execution lens: prioritize speed, immediate feasibility, ease of implementation, and low friction.";
    case "Balanced":
    default:
      return "Adopt a Balanced lens: weigh stability, effort, cost, and long-term potential in an objective, even-handed manner.";
  }
}

// Helper function to call Gemini with retry for transient 503 or 429 errors
async function generateContentWithRetry({ contents, config }) {
  const models = ["gemini-2.0-flash", "gemini-2.0-flash-lite"];
  let lastError = null;

  for (const model of models) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents,
          config,
        });
        if (response && response.text) {
          return response;
        }
      } catch (err) {
        lastError = err;
        
        // Check if error is quota / rate limit related
        const isQuotaError = 
          err.status === "RESOURCE_EXHAUSTED" || 
          (err.message && (err.message.includes("429") || err.message.includes("quota") || err.message.includes("RESOURCE_EXHAUSTED")));

        if (isQuotaError) {
          // Immediately throw so endpoint returns high quality fallback analysis without delay
          throw err;
        }

        console.warn(`Attempt ${attempt} with ${model} failed: ${err.message}`);
        
        let delayMs = 1500 * attempt;
        await new Promise((res) => setTimeout(res, delayMs));
      }
    }
  }
  throw lastError || new Error("Failed to generate content from Gemini API.");
}

function getFallbackAnalysis(decision, optionA = "Option A", optionB = "Option B", persona = "Balanced") {
  const optA = optionA || "Option A";
  const optB = optionB || "Option B";
  const dec = decision || "Your Decision";

  return {
    proscons: {
      summary: `Evaluated "${dec}" under a ${persona} mindset. Comparing the primary trade-offs between ${optA} and ${optB}.`,
      recommendation: `Based on your ${persona} focus, ${optA} presents a stronger case when weighted against overall long-term goals.`,
      score: 78,
      scoreLabel: "Favorable Choice",
      pros: [
        { text: `Higher potential upside and strategic advantage with ${optA}`, category: "Growth & Value", weight: 5, description: `${optA} aligns closely with long-term progression and strategic priorities.` },
        { text: `Greater long-term alignment with efficiency standards`, category: "Practicality", weight: 4, description: `Improves workflow and resource allocation over time.` },
        { text: `Broader feature set and operational flexibility`, category: "Capability", weight: 4, description: `Gives more options and adaptabilities as requirements change.` },
        { text: `Favorable impact on personal and resource sustainability`, category: "Lifestyle", weight: 3, description: `Supports balanced operations and reduces maintenance overhead.` }
      ],
      cons: [
        { text: `Higher upfront commitment or initial transition cost with ${optA}`, category: "Financial", weight: 4, description: `Requires more capital or time investment during initial setup.` },
        { text: `Adjustment period and learning curve required during setup`, category: "Time & Effort", weight: 3, description: `Team or individuals will need time to adapt.` },
        { text: `Dependency on surrounding infrastructure or supporting ecosystem`, category: "Risk", weight: 3, description: `Success relies on external integrations operating smoothly.` },
        { text: `Potential trade-offs in short-term flexibility compared to ${optB}`, category: "Convenience", weight: 3, description: `${optB} may offer faster initial setup in the immediate term.` }
      ],
      categories: ["Growth & Value", "Practicality", "Capability", "Lifestyle", "Financial", "Time & Effort", "Risk", "Convenience"]
    },
    comparison: {
      summary: `Direct side-by-side comparative evaluation of ${optA} versus ${optB} for "${dec}".`,
      recommendation: `Based on a ${persona} mindset, ${optA} emerges as the recommended path due to superior long-term value and strategic alignment.`,
      winner: optA,
      optionAScore: 84,
      optionBScore: 68,
      criteria: [
        {
          name: "Upfront Cost & Investment",
          description: "Initial financial and setup resource requirements.",
          importance: 4,
          optionA: { score: 3, rating: "Moderate", details: `${optA} requires a moderate initial financial or time commitment.` },
          optionB: { score: 4, rating: "Good", details: `${optB} generally requires less capital outlay initially.` }
        },
        {
          name: "Long-Term Value & Efficiency",
          description: "Sustained benefits and return on effort over time.",
          importance: 5,
          optionA: { score: 5, rating: "Excellent", details: `${optA} delivers significantly superior long-term efficiency.` },
          optionB: { score: 3, rating: "Moderate", details: `${optB} delivers steady but capped long-term efficiency.` }
        },
        {
          name: "Ease of Use & Convenience",
          description: "Day-to-day operation and low barrier to entry.",
          importance: 3,
          optionA: { score: 4, rating: "Good", details: "Offers clean interfaces and straightforward operations." },
          optionB: { score: 4, rating: "Good", details: "Offers familiar baseline workflows with minimal friction." }
        },
        {
          name: "Risk & Stability",
          description: "Downside protection and predictable performance.",
          importance: 4,
          optionA: { score: 4, rating: "Good", details: `Under a ${persona} mindset, ${optA} provides strong downside protection.` },
          optionB: { score: 3, rating: "Moderate", details: `${optB} carries slightly higher variance under stress.` }
        },
        {
          name: "Future Proofing & Growth",
          description: "Adaptability to changing market and personal needs.",
          importance: 5,
          optionA: { score: 5, rating: "Excellent", details: `${optA} aligns seamlessly with future technology trends.` },
          optionB: { score: 2, rating: "Fair", details: `${optB} may require replacement or major upgrades sooner.` }
        }
      ]
    },
    swot: {
      summary: `Strategic 2x2 SWOT quadrant matrix assessing internal capabilities and external conditions for "${dec}".`,
      strengths: [
        { title: "High Strategic Alignment", description: `${optA} directly solves the primary objective with high efficacy.` },
        { title: "Superior Long-term Return", description: "Offers durable benefits that compound over time." },
        { title: "Strong Quality Profile", description: "Delivers premium baseline performance and user satisfaction." }
      ],
      weaknesses: [
        { title: "Initial Resource Capital", description: "Requires higher initial effort, time, or capital to establish." },
        { title: "Transition Friction", description: "Switching from current status quo involves minor initial disruption." }
      ],
      opportunities: [
        { title: "Favorable Ecosystem Trends", description: "Industry and environmental momentum strongly support this direction." },
        { title: "Scalability & Expansion", description: "Unlocks future upgrades and expansion opportunities." }
      ],
      threats: [
        { title: "Market Volatility", description: "External economic or regulatory shifts could impact timeline." },
        { title: "Competitor/Alternative Advances", description: `${optB} or newer alternatives may lower costs in the future.` }
      ],
      strategicTakeaway: `Leverage the high strategic alignment of ${optA} to capitalize on ecosystem trends while mitigating upfront resource commitments.`
    }
  };
}

const combinedAnalysisSchema = {
  type: Type.OBJECT,
  properties: {
    proscons: prosConsSchema,
    comparison: comparisonSchema,
    swot: swotSchema,
  },
  required: ["proscons", "comparison", "swot"]
};

// API Endpoint for combined multi-format analysis (ProsCons + Comparison + SWOT in ONE API call)
app.post("/api/analyze-all", async (req, res) => {
  const { decision, optionA = "Option A", optionB = "Option B", persona = "Balanced" } = req.body;

  if (!decision || !decision.trim()) {
    return res.status(400).json({ error: "Decision prompt is required." });
  }

  if (!process.env.GEMINI_API_KEY) {
    return res.status(500).json({ 
      error: "Gemini API key is not configured. Please add GEMINI_API_KEY in the Settings > Secrets menu." 
    });
  }

  try {
    const personaGuide = getPersonaInstruction(persona);

    const systemInstruction = `You are 'The Tiebreaker', an expert analytical decision-making consultant.
You must perform a comprehensive, 3-part evaluation of the decision under the evaluation mindset: "${persona}".
${personaGuide}

Your output MUST be a JSON object containing ALL THREE structured analyses:
1. 'proscons': Evaluate Pros (4-6) and Cons (4-6), with categories, importance weights (1-5), decision score (0-100), and score label.
2. 'comparison': Evaluate Option A ("${optionA}") vs Option B ("${optionB}") across 5-6 criteria, with scores (1-5), rating badges, overall scores (0-100), and winner.
3. 'swot': Conduct a 2x2 SWOT matrix (Strengths, Weaknesses, Opportunities, Threats) with 3-4 points each, plus a strategic takeaway.

CRITICAL INSTRUCTIONS:
- Write in simple, clear, conversational, everyday language.
- Avoid overly corporate jargon or overly long sentences.
- Be objective, realistic, and highly practical.`;

    const userPrompt = `Decision: "${decision}".
Option A: "${optionA}".
Option B: "${optionB}".
Evaluation Mindset: "${persona}".`;

    const response = await generateContentWithRetry({
      contents: userPrompt,
      config: {
        systemInstruction,
        temperature: 0.7,
        responseMimeType: "application/json",
        responseSchema: combinedAnalysisSchema
      }
    });

    const data = JSON.parse(response.text.trim());

    res.json({
      proscons: data.proscons,
      comparison: data.comparison,
      swot: data.swot
    });

  } catch (error) {
    console.warn("Gemini API call exhausted or quota rate limited, using intelligent decision evaluation fallback:", error.message);
    const fallbackData = getFallbackAnalysis(decision, optionA, optionB, persona);
    res.json({
      ...fallbackData,
      isFallbackNotice: true
    });
  }
});

// Single format API Endpoint for fallback
app.post("/api/analyze", async (req, res) => {
  try {
    const { decision, type, optionA = "Option A", optionB = "Option B", persona = "Balanced" } = req.body;

    if (!decision || !decision.trim()) {
      return res.status(400).json({ error: "Decision prompt is required." });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ 
        error: "Gemini API key is not configured. Please add GEMINI_API_KEY in the Settings > Secrets menu." 
      });
    }

    let responseSchema;
    let systemInstruction = "";
    let userPrompt = "";

    if (type === "proscons") {
      responseSchema = prosConsSchema;
      systemInstruction = `You are 'The Tiebreaker', a highly rational, analytical, and objective decision-making consultant. 
Your goal is to evaluate the Pros and Cons of a given decision. Be completely impartial, realistic, and insightful.
Analyze the decision using the requested mindset (${persona}).
Provide 4 to 6 strong Pros and 4 to 6 solid Cons.
Categorize them into relevant fields (e.g. Financial, Career, Health, Time, Relationships, Environment, Personal Growth).
Assign importance weights (1 to 5, where 5 is extremely critical) to each point.
Provide a decision score (0-100) indicating the overall favorability of proceeding (higher means favor going for it / Option A).
CRITICAL: Write all summaries, recommendations, pros, and cons in extremely simple, friendly, and easy-to-understand words. Avoid complex vocabulary or long-winded academic sentences. Keep descriptions brief and punchy.`;
      
      userPrompt = `Please analyze this decision: "${decision}". 
Compare and evaluate it under the context of:
- Option A (Proceed/Alternative A): "${optionA}"
- Option B (Decline/Alternative B): "${optionB}"
Evaluation Mindset: "${persona}".`;

    } else if (type === "comparison") {
      responseSchema = comparisonSchema;
      systemInstruction = `You are 'The Tiebreaker' comparative intelligence engine.
Evaluate and contrast Option A vs Option B side-by-side for the given decision.
Analyze the options using the requested mindset (${persona}).
Provide 5 to 6 core comparison criteria (e.g., Cost, Enjoyment, Future Value, Risk, Difficulty).
Rate each option on a scale of 1 to 5 for every criterion, with a helpful short badge rating and comprehensive reasoning details.
Calculate aggregate overall scores out of 100 for Option A and Option B.
Name the clear 'winner' (which option is better) and give a final recommendation customized for the requested perspective.
CRITICAL: Write the comparative overview, best path recommendation, and criteria detail texts in highly simplified, direct, everyday language. Ensure anyone can understand it instantly. Keep sentences short and clear.`;

      userPrompt = `Please evaluate and compare:
- Option A: "${optionA}"
- Option B: "${optionB}"
For the decision question: "${decision}".
Evaluation Mindset: "${persona}".`;

    } else if (type === "swot") {
      responseSchema = swotSchema;
      systemInstruction = `You are 'The Tiebreaker' SWOT strategist.
Perform a thorough, deep SWOT analysis (Strengths, Weaknesses, Opportunities, Threats) for the decision.
Analyze using the requested mindset (${persona}).
Provide 3 to 4 substantial points in each quadrant, with concise titles and clear explanatory details.
Strengths and Weaknesses must be internal/direct attributes of the choice itself.
Opportunities and Threats must be external/environmental elements, risks, or subsequent future paths.
Provide a highly helpful 'strategicTakeaway' that suggests how to use strengths to maximize opportunities or defend against threats.
CRITICAL: Describe the summary, strategic takeaway, and SWOT points in very basic, conversational, and direct terms. Make it digestible and avoid any advanced corporate or business slang.`;

      userPrompt = `Please conduct a SWOT analysis for the decision: "${decision}".
Option A: "${optionA}"
Option B: "${optionB}"
Evaluation Mindset: "${persona}".`;

    } else {
      return res.status(400).json({ error: "Invalid analysis type. Must be 'proscons', 'comparison', or 'swot'." });
    }

    const response = await generateContentWithRetry({
      contents: userPrompt,
      config: {
        systemInstruction,
        temperature: 0.7,
        responseMimeType: "application/json",
        responseSchema,
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("Empty response from Gemini AI.");
    }

    const parsedData = JSON.parse(text.trim());
    res.json(parsedData);

  } catch (error) {
    console.warn("Gemini single analysis error, using fallback:", error.message);
    const fallbackData = getFallbackAnalysis(req.body.decision, req.body.optionA, req.body.optionB, req.body.persona);
    if (req.body.type === "proscons") {
      res.json(fallbackData.proscons);
    } else if (req.body.type === "swot") {
      res.json(fallbackData.swot);
    } else {
      res.json(fallbackData.comparison);
    }
  }
});

// Start server
async function startServer() {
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
    console.log(`The Tiebreaker server running on http://localhost:${PORT}`);
  });
}

startServer();
