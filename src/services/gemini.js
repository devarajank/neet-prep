import { GoogleGenerativeAI } from "@google/generative-ai";
import Constants from "expo-constants";

const API_KEY = Constants.expoConfig?.extra?.geminiApiKey || "";

if (!API_KEY) {
  console.warn(
    "GEMINI_API_KEY not found. Add it to your .env file:\nGEMINI_API_KEY=your_key_here"
  );
}

const genAI = new GoogleGenerativeAI(API_KEY);

export async function generateQuiz(topic) {
  const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

  const prompt = `You are a NEET exam expert. Generate exactly 30 multiple-choice questions on the topic: "${topic}".

Rules:
- Questions must be at NEET difficulty level
- Each question has exactly 4 options (A, B, C, D)
- Include a mix of easy, medium, and hard questions
- Provide a clear, concise explanation for the correct answer
- Return ONLY valid JSON, no markdown, no code blocks

Return this exact JSON format:
[
  {
    "question": "question text here",
    "options": ["option A", "option B", "option C", "option D"],
    "correct": 0,
    "explanation": "explanation here"
  }
]

Where "correct" is the 0-based index of the correct option (0=A, 1=B, 2=C, 3=D).
Generate all 30 questions now.`;

  const result = await model.generateContent(prompt);
  const text = result.response.text();

  // Clean up response — remove markdown code fences if present
  const cleaned = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
  const questions = JSON.parse(cleaned);

  if (!Array.isArray(questions) || questions.length === 0) {
    throw new Error("Invalid response from Gemini");
  }

  return questions;
}
