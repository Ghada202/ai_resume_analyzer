
import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  throw new Error("GEMINI_API_KEY is missing from .env");
}

export const gemini = new GoogleGenAI({
  apiKey,
});

export const AI_MODEL =
  process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

export const FALLBACK_AI_MODEL = "gemini-3.1-flash-lite";
