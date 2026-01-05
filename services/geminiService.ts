
import { GoogleGenAI, Type } from "@google/genai";
import { AuditLog, Task } from "../types";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const analyzeSystemLogs = async (logs: AuditLog[]) => {
  const ai = getAI();
  const logContext = JSON.stringify(logs.slice(-50)); // Last 50 logs

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Analyze these operational system logs for anomalies, security risks, or efficiency bottlenecks: ${logContext}`,
    config: {
      systemInstruction: "You are a senior system administrator and security analyst. Provide a concise executive summary and 3 actionable recommendations.",
    },
  });

  return response.text;
};

export const suggestTaskOptimization = async (tasks: Task[]) => {
  const ai = getAI();
  const taskContext = JSON.stringify(tasks);

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Examine the task dependency graph and statuses: ${taskContext}. Identify critical paths and potential deadlocks.`,
    config: {
      systemInstruction: "You are a project management expert specializing in DAG (Directed Acyclic Graph) task scheduling. Highlight risks and suggest re-prioritization.",
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          criticalPath: { type: Type.ARRAY, items: { type: Type.STRING } },
          bottlenecks: { type: Type.ARRAY, items: { type: Type.STRING } },
          suggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ["criticalPath", "bottlenecks", "suggestions"]
      }
    },
  });

  return JSON.parse(response.text || '{}');
};
