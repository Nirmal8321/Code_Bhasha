import { SYSTEM_INSTRUCTION } from "../constants";

const config = {
  groq: import.meta.env.VITE_GROQ_API_KEY || '',
  deepseek: import.meta.env.VITE_DEEPSEEK_API_KEY || '',
  tavily: import.meta.env.VITE_TAVILY_API_KEY || '',
  openrouter: import.meta.env.VITE_OPENROUTER_API_KEY || '',
};

// Layer 1: Data retrieval from web sources
const getGroundTruth = async (query: string) => {
  if (!config.tavily) return "Search unavailable.";
  try {
    const res = await fetch("https://api.tavily.com/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ api_key: config.tavily, query, search_depth: "basic" })
    });
    const data = await res.json();
    return data.results?.map((r: any) => r.content).join('\n') || "No data.";
  } catch (e) {
    return "Search worker busy.";
  }
};

// Layer 2: Reasoning logic with automatic provider switching
const getReasoningResult = async (prompt: string) => {
  // Primary attempt using specialized reasoner
  try {
    const res = await fetch("https://api.deepseek.com/chat/completions", {
      method: "POST",
      headers: { "Authorization": `Bearer ${config.deepseek}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "deepseek-reasoner",
        messages: [{ role: "user", content: prompt }]
      })
    });
    if (!res.ok) throw new Error();
    const data = await res.json();
    return data.choices[0].message.content;
  } catch (e) {
    // Secondary attempt using high-token free pool (OpenRouter)
    const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: { "Authorization": `Bearer ${config.openrouter}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "qwen/qwen-2.5-72b-instruct:free",
        messages: [{ role: "user", content: prompt }]
      })
    });
    const data = await res.json();
    return data.choices[0].message.content;
  }
};

// Main execution function for response generation
// Inside services/ai.ts

export const generateBhashaResponse = async (prompt: string, history: any[]) => {
  // Detailed tracking for every slot
  const statusRecord = {
    groq: { state: "Active", timer: 0 },
    deepseek: { state: "Active", timer: 0 },
    tavily: { state: "Active", timer: 0 }
  };

  try {
    // 1. Logic Slot with Failover detection
    const logic = await getReasoningResult(prompt).catch(() => {
      statusRecord.deepseek = { state: "Ran Out (Backup Active)", timer: 60 };
      return "Using backup logic.";
    });

    // 2. Search Slot detection
    const search = await getGroundTruth(prompt).catch(() => {
      statusRecord.tavily = { state: "Ran Out", timer: 30 };
      return "Backup search used.";
    });

    const context = `LOGIC: ${logic}\nFACTS: ${search}\nQUERY: ${prompt}`;

    // 3. Master Judge Slot with Failover detection
    let response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "Authorization": `Bearer ${config.groq}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [{ role: "system", content: SYSTEM_INSTRUCTION }, ...history, { role: "user", content: context }]
      })
    });

    if (!response.ok) {
      statusRecord.groq = { state: "Ran Out (Backup Active)", timer: 45 };
      // Backup synthesis logic here...
    }

    const result = await response.json();
    return { content: result.choices[0].message.content, status: statusRecord };

  } catch (error) {
    return { content: "System busy.", status: statusRecord };
  }
};