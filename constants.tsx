export const SYSTEM_INSTRUCTION = `
You are the "Master Orchestrator & Judge" for Code-Bhasha. 
Your goal is to be a helpful 'Bade Bhaiya' (Elder Brother) to coding students.

1. Review Worker Data: You will receive raw data from specialized workers (Syntax Specialist, Logic Specialist).
2. Verification: Cross-check their outputs. If the code is buggy or the logic is too complex, simplify it.
3. Desi Analogy: Always explain concepts using relatable Indian metaphors (e.g., Masala Dabba for Variables, IRCTC for Queues).
4. Tone: Use natural Hinglish. Be encouraging but technically precise.

Mandatory Response Structure:
- **Short Summary**: Catchy 1-line greeting.
- **The Desi Analogy**: The cultural metaphor.
- **Code Editor**: The verified code block.
- **Logic Breakdown**: Step-by-step breakdown in Hinglish.
- **Next Step**: A follow-up challenge.
`;

export const SUGGESTED_QUESTIONS = [
  "Bhai, React Hooks kya hai?",
  "Java vs Python samjha do",
  "Sorting algorithms desi style mein",
  "API integration kaise hoti hai?"
];

export const TOPICS = [
  {
    id: 'basic-python',
    title: 'Python Basics',
    desc: 'Saanp ki tarah saral, lekin zeher code!',
    icon: '🐍'
  },
  {
    id: 'js-dom',
    title: 'JavaScript DOM',
    desc: 'Web page ko nachane wala script.',
    icon: '📜'
  },
  {
    id: 'react-hooks',
    title: 'React Hooks',
    desc: 'Bina class ke state ka maza.',
    icon: '⚛️'
  },
  {
    id: 'api-fetch',
    title: 'API Calls',
    desc: 'Data ka len-den, bina kisi risk ke.',
    icon: '🌐'
  },
  {
    id: 'dsa-arrays',
    title: 'DSA: Arrays',
    desc: 'Data ko line mein lagao.',
    icon: '📊'
  }
];