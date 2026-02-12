import { GoogleGenerativeAI } from "@google/generative-ai";
import { SYSTEM_INSTRUCTION } from "../constants";

const config = {
  gemini: import.meta.env.VITE_GEMINI_API_KEY || '',
  groq: import.meta.env.VITE_GROQ_API_KEY || '',
  deepseek: import.meta.env.VITE_DEEPSEEK_API_KEY || '',
  tavily: import.meta.env.VITE_TAVILY_API_KEY || '',
};

// Helper for Layer 3: Web Search (with Error Catching)
const searchWeb = async (query: string) => {
  if (!config.tavily) return "Search unavailable.";
  try {
    const res = await fetch("https://api.tavily.com/search", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ api_key: config.tavily, query, search_depth: "basic", max_results: 3 })
    });
    const data = await res.json();
    return data.results?.map((r: any) => `Source: ${r.title}\nInfo: ${r.content}`).join('\n\n') || "";
  } catch (e) { return "Web search failed."; }
};

// Helper for Layer 2: DeepSeek Logic (with Error Catching)
const getDeepSeekLogic = async (prompt: string) => {
  if (!config.deepseek) return "Logic worker offline.";
  try {
    const res = await fetch("https://api.deepseek.com/chat/completions", {
      method: "POST",
      headers: { "Authorization": `Bearer ${config.deepseek}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "deepseek-reasoner",
        messages: [{ role: "user", content: `Explain logic for: ${prompt}` }]
      })
    });

    if (res.status === 402) return "DeepSeek Worker is on strike (Payment Required). Using Master knowledge.";

    const data = await res.json();
    return data.choices[0].message.content;
  } catch (e) { return "Reasoning worker failed."; }
};

export const generateBhashaResponse = async (
  prompt: string,
  history: { role: 'user' | 'model', content: string }[],
  image?: string
) => {
  try {
    // Ensuring genAI is initialized within the scope
    const genAI = new GoogleGenerativeAI(config.gemini);

    /**
     * FIX: Using the most robust model identifier for the v1beta endpoint.
     * 'gemini-1.5-flash-latest' is designed to be the fallback for all v1beta calls.
     */
    const model = genAI.getGenerativeModel({ 
      model: "gemini-2.0-flash-exp", 
      systemInstruction: SYSTEM_INSTRUCTION 
    });

    // Parallel Execution of specialized agents
    const [logicWorker, searchData] = await Promise.all([
      getDeepSeekLogic(prompt).catch(() => "Worker Busy"),
      prompt.length > 20 ? searchWeb(prompt).catch(() => "Search Busy") : Promise.resolve("No search needed")
    ]);

    /**
     * Formatting history to SDK standards
     */
    const formattedHistory = history.map(h => ({
      role: h.role,
      parts: [{ text: h.content }]
    }));

    const chat = model.startChat({ 
      history: formattedHistory 
    });

    const messageParts: any[] = [
      { text: `WORKER_LOGIC: ${logicWorker}\nGROUND_TRUTH: ${searchData}\n\nUSER_QUERY: ${prompt}` }
    ];

    if (image) {
      messageParts.push({
        inlineData: { mimeType: 'image/jpeg', data: image.split(',')[1] }
      });
    }

    const result = await chat.sendMessage(messageParts);
    return result.response.text();
  } catch (error: any) {
    console.error("Master Judge Error:", error);
    // Returning the exact error so you can see it in the UI
    return `Bhai, logic mein error hai: ${error.message || 'Check your .env'}`;
  }
};