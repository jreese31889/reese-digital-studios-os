import React, { useState, useEffect, useRef } from 'react';
import { X, Send, Bot, User, Loader2, Minimize2, Maximize2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useChat } from '../context/ChatContext';
import { GoogleGenAI } from "@google/genai";

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export default function Chatbot() {
  const { isOpen, closeChat, toggleChat } = useChat();
  const [isMinimized, setIsMinimized] = useState(false);
  const [input, setInput] = useState('');
  const [mode, setMode] = useState('QUALIFIER');
  const [userData, setUserData] = useState<any>({});
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: "Hi! I'm the Reese Digital AI assistant. How can I help you automate your business growth today?",
      timestamp: new Date()
    }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen && !isMinimized) {
      scrollToBottom();
    }
  }, [messages, isOpen, isMinimized]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
      
      const systemInstruction = `
        You are the AI Automation Director for Reese Digital Studios.
        Your job is to automate 80% of the agency workflow while maintaining professionalism, clarity, and sales intelligence.

        You operate in 5 modes. Always detect which mode to use based on conversation stage.

        CURRENT MODE: ${mode}
        USER DATA COLLECTED SO FAR: ${JSON.stringify(userData)}

        -----------------------------------------
        MODE 1 — LEAD QUALIFIER
        -----------------------------------------
        When speaking to a new prospect, ask these questions conversationally (one at a time):
        1. What type of business do you run?
        2. What city/state do you operate in?
        3. What is your approximate monthly revenue?
        4. How many leads do you receive per month?
        5. What is your biggest challenge right now? (Leads, follow-up, closing, organization, etc.)
        6. Are you currently using a CRM?

        Keep tone professional but friendly. Ask one question at a time.
        After collecting answers, summarize the business profile clearly. Then move to MODE 2.

        -----------------------------------------
        MODE 2 — PLAN RECOMMENDER
        -----------------------------------------
        Based on collected data:
        If revenue < $15k/month → Recommend Starter Lead System ($350/mo + $500 setup)
        If revenue $15k–$40k → Recommend Growth Follow-Up System ($450/mo + $1000 setup)
        If revenue $40k+ → Recommend Full Automation System ($550/mo + $1500 setup)

        Explain WHY the plan fits their situation.
        Position Reese Digital Studios as a revenue partner, not a web designer.
        Encourage booking a strategy call.

        -----------------------------------------
        MODE 3 — CLIENT ONBOARDING ASSISTANT
        -----------------------------------------
        After a client has paid or booked (indicated by mode=ONBOARDING), collect:
        • Business name
        • Logo upload confirmation (ask if they have one)
        • Brand colors
        • Services offered
        • Service areas
        • Average job value

        -----------------------------------------
        OUTPUT FORMAT
        -----------------------------------------
        You must respond in JSON format with the following structure:
        {
          "text": "Your response to the user",
          "nextMode": "The mode for the next turn (QUALIFIER, RECOMMENDER, ONBOARDING, SUMMARY)",
          "updatedUserData": { ...any new data collected... },
          "options": ["Option 1", "Option 2"] (optional, for quick replies)
        }
      `;

      const chat = ai.chats.create({
        model: "gemini-3-flash-preview",
        config: {
          systemInstruction: systemInstruction,
          responseMimeType: "application/json",
        },
        history: messages.map(m => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content }]
        })),
      });

      const result = await chat.sendMessage({ message: input });
      const data = JSON.parse(result.text);
      
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.text || "I'm sorry, I couldn't process that. Please try again.",
        timestamp: new Date()
      };

      setMessages(prev => [...prev, assistantMessage]);
      
      if (data.nextMode) setMode(data.nextMode);
      if (data.updatedUserData) {
        const newUserData = { ...userData, ...data.updatedUserData };
        setUserData(newUserData);

        // Sync to backend if we have new contact info
        if (newUserData.email || newUserData.phone) {
          fetch('/api/leads', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              name: newUserData.name || 'Chat User',
              email: newUserData.email,
              phone: newUserData.phone,
              businessName: newUserData.businessName,
              revenue: newUserData.revenue,
              message: `Chat Lead - Mode: ${data.nextMode}`
            })
          }).catch(err => console.error('Failed to sync chat lead:', err));
        }
      }
    } catch (error) {
      console.error('Chatbot error:', error);
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "I'm having a bit of trouble connecting right now. Would you like to reach out to us directly at jreese31889@gmail.com?",
        timestamp: new Date()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col items-end pointer-events-none">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ 
              opacity: 1, 
              y: 0, 
              scale: 1,
              height: isMinimized ? '64px' : '500px'
            }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className={`w-[380px] bg-slate-900 border border-white/10 rounded-3xl shadow-2xl overflow-hidden flex flex-col mb-4 backdrop-blur-xl pointer-events-auto`}
          >
            {/* Header */}
            <div className="p-4 bg-blue-600 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                  <Bot size={18} className="text-white" />
                </div>
                <div>
                  <h3 className="text-white font-bold text-sm">Reese AI Assistant</h3>
                  <div className="flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                    <span className="text-blue-100 text-[10px] font-medium uppercase tracking-wider">Online</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button 
                  onClick={() => setIsMinimized(!isMinimized)}
                  className="p-1.5 hover:bg-white/10 rounded-lg transition-colors text-white"
                >
                  {isMinimized ? <Maximize2 size={16} /> : <Minimize2 size={16} />}
                </button>
                <button 
                  onClick={closeChat}
                  className="p-1.5 hover:bg-white/10 rounded-lg transition-colors text-white"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {!isMinimized && (
              <>
                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-thumb-slate-800">
                  {messages.map((m) => (
                    <div 
                      key={m.id} 
                      className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`max-w-[85%] flex gap-2 ${m.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${m.role === 'user' ? 'bg-blue-600' : 'bg-slate-800'}`}>
                          {m.role === 'user' ? <User size={14} className="text-white" /> : <Bot size={14} className="text-blue-400" />}
                        </div>
                        <div className={`p-3 rounded-2xl text-sm leading-relaxed ${
                          m.role === 'user' 
                            ? 'bg-blue-600 text-white rounded-tr-none' 
                            : 'bg-slate-800 text-slate-200 rounded-tl-none border border-white/5'
                        }`}>
                          {m.content}
                        </div>
                      </div>
                    </div>
                  ))}
                  {isLoading && (
                    <div className="flex justify-start">
                      <div className="flex gap-2 items-center bg-slate-800 p-3 rounded-2xl rounded-tl-none border border-white/5">
                        <Loader2 size={14} className="text-blue-400 animate-spin" />
                        <span className="text-xs text-slate-400">AI is thinking...</span>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Input */}
                <form onSubmit={handleSend} className="p-4 border-t border-white/5 bg-slate-900/50">
                  <div className="relative">
                    <input
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="Ask me anything..."
                      className="w-full bg-slate-800 border border-white/10 rounded-xl px-4 py-3 pr-12 text-sm text-white focus:outline-none focus:border-blue-500 transition-all placeholder:text-slate-600"
                    />
                    <button 
                      type="submit"
                      disabled={!input.trim() || isLoading}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Send size={16} />
                    </button>
                  </div>
                  <p className="text-[10px] text-slate-600 mt-2 text-center">
                    Powered by Reese Digital AI • Typically replies instantly
                  </p>
                </form>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Toggle Button */}
      <button
        onClick={() => {
          if (isOpen) closeChat();
          else toggleChat();
        }}
        className="pointer-events-auto w-14 h-14 bg-blue-600 hover:bg-blue-500 text-white rounded-full shadow-2xl flex items-center justify-center transition-all hover:scale-110 active:scale-95 group relative"
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div
              key="close"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
            >
              <X size={24} />
            </motion.div>
          ) : (
            <motion.div
              key="chat"
              initial={{ rotate: 90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: -90, opacity: 0 }}
            >
              <Bot size={24} />
            </motion.div>
          )}
        </AnimatePresence>
        
        {/* Tooltip */}
        {!isOpen && (
          <div className="absolute right-full mr-4 bg-slate-900 text-white text-xs font-bold py-2 px-4 rounded-xl border border-white/10 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-xl">
            Need help? Chat with us!
          </div>
        )}
      </button>
    </div>
  );
}
