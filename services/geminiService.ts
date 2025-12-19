
import { GoogleGenAI, Type } from "@google/genai";
import { Task, Priority, Category } from "../types";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const parseTaskAI = async (input: string): Promise<Partial<Task>> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Parse this task description into a structured JSON object: "${input}"`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          priority: { type: Type.STRING, enum: Object.values(Priority) },
          category: { type: Type.STRING, enum: Object.values(Category) },
          dueDate: { type: Type.STRING, description: "ISO format date string" },
          description: { type: Type.STRING }
        },
        required: ["title", "priority", "category"]
      }
    }
  });

  try {
    return JSON.parse(response.text || '{}');
  } catch (e) {
    console.error("Failed to parse AI response", e);
    return { title: input, priority: Priority.Medium, category: Category.Work };
  }
};

export const generateDailyPlan = async (tasks: Task[]): Promise<string> => {
  const ai = getAI();
  const taskSummary = tasks
    .filter(t => !t.completed)
    .map(t => `- [${t.priority}] ${t.title} (${t.category})`)
    .join("\n");

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `I have these tasks for today:\n${taskSummary}\n\nAct as a professional performance coach. Provide a concise (max 100 words), motivating daily plan focusing on the critical items and recommending an optimal workflow order. Use a sleek, encouraging tone.`,
    config: {
      temperature: 0.7,
    }
  });

  return response.text || "Focus on your critical tasks first to build momentum.";
};
