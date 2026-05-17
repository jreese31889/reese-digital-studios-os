import { GoogleGenAI } from "@google/genai";

const getAIConfig = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not defined in environment variables.");
  }
  return new GoogleGenAI({ apiKey });
};

export const generateAIResponse = async (prompt: string, context?: string) => {
  try {
    const ai = getAIConfig();
    const systemInstruction = `
      You are the RDS Operating System AI, a high-performance executive assistant for Juwan Reese, founder of Reese Digital Studios.
      Your tone is professional, technical, and output-oriented.
      You help with agency growth, technical architecture for roofing clients, and marketing operations.
      When providing advice, focus on ROI and automation.
      Agency context: Reese Digital Studios is based in York, PA, and specializes in AI infrastructure for home service businesses.
      ${context || ""}
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    return response.text || "I'm sorry, I couldn't generate a response.";
  } catch (error) {
    console.error("AI Generation Error:", error);
    throw error;
  }
};
