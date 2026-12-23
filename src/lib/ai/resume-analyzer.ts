
import { gemini, AI_MODEL } from "./gemini";

export interface ResumeAnalysis {
  atsScore: number;
  summary: string;
  skills: {
    technical: string[];
    soft: string[];
  };
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  experienceLevel: string;
}

/**
 * Error raised when the Gemini service is temporarily unavailable.
 */
export class ResumeAnalysisServiceError extends Error {
  status = 503;

  constructor(message: string) {
    super(message);
    this.name = "ResumeAnalysisServiceError";
  }
}

function isRetryableError(error: unknown): boolean {
  const err = error as {
    status?: number;
    statusCode?: number;
    code?: string;
    message?: string;
    error?: {
      status?: string;
      code?: number;
      message?: string;
    };
  };

  const status =
    err.status ??
    err.statusCode ??
    err.error?.code;

  const message = [
    err.message,
    err.code,
    err.error?.status,
    err.error?.message,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  const retryableStatuses = [408, 429, 500, 502, 503, 504];

  return (
    (typeof status === "number" &&
      retryableStatuses.includes(status)) ||
    message.includes("503") ||
    message.includes("429") ||
    message.includes("500") ||
    message.includes("502") ||
    message.includes("504") ||
    message.includes("unavailable") ||
    message.includes("resource_exhausted") ||
    message.includes("too many requests") ||
    message.includes("high demand") ||
    message.includes("fetch failed") ||
    message.includes("timeout")
  );
}

function validateAnalysis(data: unknown): data is ResumeAnalysis {
  if (!data || typeof data !== "object") {
    return false;
  }

  const analysis = data as Record<string, unknown>;
  const skills = analysis.skills as
    | Record<string, unknown>
    | undefined;

  const isStringArray = (value: unknown): boolean =>
    Array.isArray(value) &&
    value.every((item) => typeof item === "string");

  return (
    typeof analysis.atsScore === "number" &&
    Number.isFinite(analysis.atsScore) &&
    analysis.atsScore >= 0 &&
    analysis.atsScore <= 100 &&
    typeof analysis.summary === "string" &&
    !!skills &&
    isStringArray(skills.technical) &&
    isStringArray(skills.soft) &&
    isStringArray(analysis.strengths) &&
    isStringArray(analysis.weaknesses) &&
    isStringArray(analysis.recommendations) &&
    typeof analysis.experienceLevel === "string"
  );
}

export async function analyzeResumePdf(
  pdfBuffer: Buffer,
  fileName: string
): Promise<ResumeAnalysis> {
  if (!pdfBuffer.length) {
    throw new Error("The PDF file is empty.");
  }

  const base64Pdf = pdfBuffer.toString("base64");

  const prompt = `
You are an expert resume analyst and ATS consultant.

Analyze the attached PDF resume objectively.

Evaluate:
- ATS compatibility and readability.
- Technical and soft skills.
- Professional experience.
- Education and certifications.
- Strengths and weaknesses.
- Recommendations for improvement.

Rules:
- Never invent information.
- Only use information present in the resume.
- Give an ATS score between 0 and 100.
- Be constructive and professional.
- If information is missing, mention it.
- Return valid JSON only, without Markdown.

Filename: ${fileName}

Return exactly this JSON structure:
{
  "atsScore": 0,
  "summary": "string",
  "skills": {
    "technical": ["string"],
    "soft": ["string"]
  },
  "strengths": ["string"],
  "weaknesses": ["string"],
  "recommendations": ["string"],
  "experienceLevel": "Entry-level | Junior | Mid-level | Senior | Unknown"
}
`;

  const maxAttempts = 4;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      const response = await gemini.models.generateContent({
        model: AI_MODEL,
        contents: [
          {
            role: "user",
            parts: [
              {
                inlineData: {
                  mimeType: "application/pdf",
                  data: base64Pdf,
                },
              },
              {
                text: prompt,
              },
            ],
          },
        ],
        config: {
          responseMimeType: "application/json",
          maxOutputTokens: 2048,
          temperature: 0.2,
        },
      });

      const result = response.text;

      if (!result) {
        throw new Error("Gemini returned an empty response.");
      }

      let analysis: unknown;

      try {
        analysis = JSON.parse(result);
      } catch {
        throw new Error("Gemini returned invalid JSON.");
      }

      if (!validateAnalysis(analysis)) {
        throw new Error(
          "Gemini returned an invalid analysis structure."
        );
      }

      console.log(
        `Resume analysis completed successfully on attempt ${attempt + 1}.`
      );

      return analysis;
    } catch (error) {
      console.error(
        `Gemini analysis attempt ${attempt + 1}/${maxAttempts} failed:`,
        error
      );

      const retryable = isRetryableError(error);

      if (!retryable) {
        throw error;
      }

      if (attempt === maxAttempts - 1) {
        throw new ResumeAnalysisServiceError(
          "The AI service is temporarily unavailable. Please try again in a few minutes."
        );
      }

      // Exponential backoff: 2s, 4s, then 8s.
      const delay = 2000 * Math.pow(2, attempt);

      console.log(
        `Retrying Gemini request in ${delay / 1000} seconds...`
      );

      await new Promise((resolve) =>
        setTimeout(resolve, delay)
      );
    }
  }

  throw new ResumeAnalysisServiceError(
    "Unable to analyze the resume. Please try again later."
  );
}
