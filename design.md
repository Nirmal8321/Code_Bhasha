# System Design: CodeBhasha Orchestration Logic

## Architecture Pattern
CodeBhasha follows the **Orchestrator-Worker Pattern**. The system acts as a "Senior Developer" (Orchestrator) who delegates tasks to "Specialist Interns" (Workers) before reviewing the final output.



## Core Components

### 1. The Controller (ai.ts)
- **Parallel Processing**: Uses asynchronous `Promise.all` to trigger reasoning and search workers simultaneously, ensuring ultra-low latency.
- **Prompt Synthesis**: Merges worker outputs into a structured context for the Master Judge.

### 2. The Resilience Layer
- **Status Mapping**: Real-time detection of API failures (e.g., 402 No Credits, 429 Rate Limits).
- **Countdown Heartbeat**: A `useEffect` driven timer in the UI that calculates recovery time for offline agents.

### 3. Data Sanitization
- **Role Alignment**: Automatically converts internal roles to standard API roles (e.g., 'model' to 'assistant') to prevent 400 Bad Request errors.

## Sequence Flow
1. **Input**: User submits a code doubt in Hinglish.
2. **Execution**: DeepSeek (Logic) and Tavily (Search) run in parallel.
3. **Synthesis**: Groq (Master Judge) reviews the logic and facts against the `SYSTEM_INSTRUCTION`.
4. **Output**: Result is displayed with updated health badges for each agent.