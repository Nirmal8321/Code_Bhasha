# CodeBhasha: Multi-Agent AI Code Verification Suite

## Project Overview
CodeBhasha is an intelligent AI orchestration platform designed to provide high-accuracy technical assistance in Hinglish. By using a "Multi-Agent" architecture, it solves the critical problem of LLM hallucinations in coding, ensuring that every answer is cross-verified by specialized reasoning and search agents.

## Functional Requirements
1. **Multi-Agent Orchestration**: Coordination between three specialized AI layers:
   - **Master Judge (Groq/Llama 3.3)**: Final synthesis and Hinglish delivery.
   - **Logic Worker (DeepSeek)**: Deep reasoning for complex coding logic.
   - **Ground Truth Worker (Tavily)**: Real-time web searching for latest documentation.
2. **Dynamic UI Status Bar**: Real-time health monitoring of API connectivity and quota limits.
3. **Resilience Mechanism**: Automatic fallback logic and countdown timers for API rate-limiting recovery.
4. **Context-Aware Chat**: Management of conversation history with role-based filtering for stable API calls.

## Tech Stack (Optimized for AWS Bharat Hackathon)
- **Frontend**: React.js with Vite and Tailwind CSS.
- **Orchestration**: Node.js/TypeScript.
- **AI Infrastructure**: Groq (Llama 3.3 70B), DeepSeek API, Tavily Search API.
- **Deployment Strategy**: Targeted for AWS Amplify/S3 for high-speed delivery.