import { SYSTEM_INSTRUCTION } from "../constants";

const config = {
  groq: import.meta.env.VITE_GROQ_API_KEY || '',
  deepseek: import.meta.env.VITE_DEEPSEEK_API_KEY || '',
  tavily: import.meta.env.VITE_TAVILY_API_KEY || '',
};

// Layer 3: Web Search (Tavily)
const searchWeb = async (query: string) => {
  if (!config.tavily) throw new Error("API Key Missing");
  const res = await fetch("https://api.tavily.com/search", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ api_key: config.tavily, query, search_depth: "basic", max_results: 3 })
  });
  if (!res.ok) throw new Error("Limit Reached");
  const data = await res.json();
  return data.results?.map((r: any) => `Source: ${r.title}\nInfo: ${r.content}`).join('\n\n') || "";
};

// Layer 2: DeepSeek Logic
const getDeepSeekLogic = async (prompt: string) => {
  if (!config.deepseek) throw new Error("API Key Missing");
  const res = await fetch("https://api.deepseek.com/chat/completions", {
    method: "POST",
    headers: { "Authorization": `Bearer ${config.deepseek}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "deepseek-reasoner",
      messages: [{ role: "user", content: `Explain logic for: ${prompt}` }]
    })
  });
  if (res.status === 402) throw new Error("No Credits");
  if (!res.ok) throw new Error("Offline");
  const data = await res.json();
  return data.choices[0].message.content;
};

// Inside services/ai.ts
/**
 * MASTER JUDGE: Groq (Llama 3.3 70B)
 * This function orchestrates specialized agents and returns both the answer 
 * and the real-time health status of the workers.
 */
export const generateBhashaResponse = async (
  prompt: string,
  history: { role: string, content: string }[]
) => {
  // Initialize status tracking for the UI
  const currentStatus = {
    groq: "Active",
    deepseek: "Active",
    tavily: "Active",
    waitTime: 0
  };

  try {
    // 1. Parallel Execution: Run reasoning and search agents simultaneously
    const [logicWorker, searchData] = await Promise.all([
      getDeepSeekLogic(prompt).catch((e) => {
        // If DeepSeek fails (e.g., 402 No Credits), update status and suggest wait
        currentStatus.deepseek = `Offline (${e.message || "Error"})`;
        currentStatus.waitTime = 60; 
        return "Worker Busy - Using Master knowledge.";
      }),
      prompt.length > 20 ? searchWeb(prompt).catch((e) => {
        // If Tavily fails (e.g., Limit Reached), update status and suggest wait
        currentStatus.tavily = `Offline (${e.message || "Limit"})`;
        currentStatus.waitTime = Math.max(currentStatus.waitTime, 30);
        return "Search Busy - Using internal training data.";
      }) : Promise.resolve("No search needed for short query.")
    ]);

    // 2. Synthesize Context: Combine worker outputs for the Master Judge
    const combinedContext = `WORKER_LOGIC: ${logicWorker}\nGROUND_TRUTH: ${searchData}\n\nUSER_QUERY: ${prompt}`;

    // 3. Master Judge Call: Use Groq for the final Hinglish response
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${config.groq}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: SYSTEM_INSTRUCTION },
          ...history,
          { role: "user", content: combinedContext }
        ],
        temperature: 0.7,
        max_tokens: 4096
      })
    });

    // 4. Handle API Failures
    if (!response.ok) {
      currentStatus.groq = "Offline (API Error)";
      const errorData = await response.json();
      throw new Error(errorData.error?.message || "Groq API Error");
    }

    /**
     * FIX: Define 'result' by parsing the response body.
     * This prevents the "Cannot find name 'result'" TypeScript error.
     */
    const result = await response.json();

    // 5. Return content and the health status to update the UI badges
    return {
      content: result.choices[0].message.content,
      status: currentStatus
    };

  } catch (error: any) {
    console.error("Master Judge Error:", error);
    return {
      content: `Bhai, logic mein error hai: ${error.message || 'Check .env'}`,
      status: { ...currentStatus, groq: "Offline", waitTime: 45 }
    };
  }
};