
export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  image?: string;
}

export interface Topic {
  id: string;
  title: string;
  description: string;
  analogy: string;
  language: 'Python' | 'Java' | 'JavaScript' | 'C++';
}

export interface ChatState {
  messages: Message[];
  isLoading: boolean;
  currentLanguage: string;
}
