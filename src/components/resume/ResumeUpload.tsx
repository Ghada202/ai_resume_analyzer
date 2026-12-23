"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Upload,
  FileText,
  X,
  CheckCircle,
  AlertCircle,
  Loader2,
  CloudUpload,
  BrainCircuit,
  Target,
  Lightbulb,
  TrendingUp,
  ShieldCheck,
} from "lucide-react";

interface Resume {
  id: string;
  fileName: string;
  fileSize: number;
  createdAt: string;
}

interface ResumeAnalysis {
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

const MAX_FILE_SIZE = 5 * 1024 * 1024;

export default function ResumeUpload() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [resume, setResume] = useState<Resume | null>(null);
  const [analysis, setAnalysis] = useState<ResumeAnalysis | null>(null);
  const [analysisId, setAnalysisId] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [dragging, setDragging] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const validateFile = (selectedFile: File): boolean => {
    setError("");
    setSuccess("");
    setAnalysis(null);
    setAnalysisId(null);
    setResume(null);

    if (
      selectedFile.type !== "application/pdf" ||
      !selectedFile.name.toLowerCase().endsWith(".pdf")
    ) {
      setFile(null);
      setError("Veuillez sélectionner un fichier PDF valide.");
      return false;
    }

    if (selectedFile.size === 0 || selectedFile.size > MAX_FILE_SIZE) {
      setFile(null);
      setError("Le fichier doit avoir une taille comprise entre 1 octet et 5 Mo.");
      return false;
    }

    setFile(selectedFile);
    return true;
  };

  const handleFileChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const selectedFile = event.target.files?.[0];

    if (selectedFile) {
      validateFile(selectedFile);
    }

    event.target.value = "";
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);

    const droppedFile = event.dataTransfer.files?.[0];

    if (droppedFile) {
      validateFile(droppedFile);
    }
  };

  // Upload resume
  const handleUpload = async () => {
    if (!file || loading || analyzing) return;

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/resumes/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Échec de l'envoi du CV.");
      }

      if (!data.resume?.id) {
        throw new Error("La réponse du serveur est invalide.");
      }

      setResume(data.resume);
      setFile(null);
      setAnalysis(null);
      setAnalysisId(null);

      setSuccess("Votre CV a été envoyé avec succès !");

      // Refresh server-side dashboard data
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Une erreur est survenue pendant l'envoi."
      );
    } finally {
      setLoading(false);
    }
  };

  // Analyze resume and save result
  const handleAnalyze = async () => {
    if (!resume || analyzing || loading) return;

    setAnalyzing(true);
    setError("");
    setSuccess("");
    setAnalysis(null);
    setAnalysisId(null);

    try {
      const response = await fetch("/api/resumes/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          resumeId: resume.id,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Impossible d'analyser votre CV."
        );
      }

      if (!data.analysis) {
        throw new Error("Aucun résultat retourné par l'IA.");
      }

      setAnalysis(data.analysis);
      setAnalysisId(data.analysisId ?? null);

      setSuccess(
        data.analysisId
          ? "Analyse terminée et enregistrée dans votre historique !"
          : "Analyse terminée."
      );

      // Refresh dashboard statistics and analysis history
      router.refresh();
    } catch (err) {
      console.error("AI Resume Analysis:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Une erreur est survenue pendant l'analyse IA."
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const removeFile = () => {
    setFile(null);
    setError("");
    setSuccess("");
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-400";
    if (score >= 60) return "text-yellow-400";
    return "text-red-400";
  };

  const getScoreLabel = (score: number) => {
    if (score >= 80) return "Excellent";
    if (score >= 60) return "Good";
    if (score >= 40) return "Needs improvement";
    return "Weak";
  };

  return (
    <div className="space-y-6">
      {/* Upload Card */}
      <div className="w-full rounded-2xl border border-gray-700 bg-slate-900 p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-blue-500/10 p-3">
            <FileText className="h-6 w-6 text-blue-400" />
          </div>

          <div>
            <h2 className="text-xl font-bold text-white">
              My Resume
            </h2>
            <p className="text-sm text-slate-400">
              Upload your CV and analyze it with AI.
            </p>
          </div>
        </div>

        {/* Upload Zone */}
        <div
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={(event) => {
            event.preventDefault();
            setDragging(false);
          }}
          onDrop={handleDrop}
          onClick={() => {
            if (!loading && !analyzing) {
              inputRef.current?.click();
            }
          }}
          className={`cursor-pointer rounded-xl border-2 border-dashed p-8 text-center transition ${
            dragging
              ? "border-blue-500 bg-blue-500/10"
              : "border-slate-600 hover:border-blue-400 hover:bg-slate-800"
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,application/pdf"
            onChange={handleFileChange}
            className="hidden"
          />

          <CloudUpload className="mx-auto mb-4 h-12 w-12 text-blue-400" />

          <p className="font-semibold text-white">
            Drag and drop your resume here
          </p>

          <p className="mt-1 text-sm text-slate-400">
            Or click to browse your files
          </p>

          <p className="mt-3 text-xs text-slate-500">
            PDF only · Maximum size: 5 MB
          </p>
        </div>

        {/* Selected File */}
        {file && (
          <div className="mt-4 flex items-center justify-between rounded-xl border border-blue-500/30 bg-blue-500/10 p-4">
            <div className="flex min-w-0 items-center gap-3">
              <FileText className="h-8 w-8 shrink-0 text-blue-400" />

              <div className="min-w-0">
                <p className="truncate font-medium text-white">
                  {file.name}
                </p>
                <p className="text-xs text-slate-400">
                  {formatFileSize(file.size)}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                removeFile();
              }}
              disabled={loading || analyzing}
              className="rounded-lg p-2 text-slate-400 hover:text-red-400 disabled:opacity-50"
              aria-label="Remove selected file"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        )}

        {/* Messages */}
        {error && (
          <div
            role="alert"
            className="mt-4 flex items-center gap-2 rounded-lg bg-red-500/10 p-3 text-sm text-red-400"
          >
            <AlertCircle className="h-5 w-5 shrink-0" />
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mt-4 flex items-center gap-2 rounded-lg bg-green-500/10 p-3 text-sm text-green-400"
          >
            <CheckCircle className="h-5 w-5 shrink-0" />
            {success}
          </div>
        )}

        {/* Upload Button */}
        <button
          type="button"
          onClick={handleUpload}
          disabled={!file || loading || analyzing}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              Uploading...
            </>
          ) : (
            <>
              <Upload className="h-5 w-5" />
              Upload Resume
            </>
          )}
        </button>

        {/* Uploaded Resume */}
        {resume && (
          <div className="mt-6 rounded-xl border border-green-500/30 bg-green-500/5 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <FileText className="h-8 w-8 shrink-0 text-green-400" />

                <div className="min-w-0">
                  <p className="truncate font-semibold text-white">
                    {resume.fileName}
                  </p>
                  <p className="text-xs text-slate-400">
                    {formatFileSize(resume.fileSize)}
                  </p>
                </div>
              </div>

              <span className="flex items-center gap-1 text-sm text-green-400">
                <CheckCircle className="h-4 w-4" />
                Uploaded
              </span>
            </div>

            <button
              type="button"
              onClick={handleAnalyze}
              disabled={analyzing || loading}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-purple-600 px-5 py-3 font-semibold text-white transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {analyzing ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  AI is analyzing your resume...
                </>
              ) : (
                <>
                  <BrainCircuit className="h-5 w-5" />
                  Analyze with AI
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* AI Analysis Results */}
      {analysis && (
        <div className="space-y-6 rounded-2xl border border-purple-500/30 bg-slate-900 p-6">
          <div className="flex items-center gap-3">
            <BrainCircuit className="h-7 w-7 text-purple-400" />

            <div>
              <h2 className="text-2xl font-bold text-white">
                AI Resume Analysis
              </h2>

              <p className="text-sm text-slate-400">
                Your personalized resume evaluation
              </p>

              {analysisId && (
                <p className="mt-1 text-xs text-green-400">
                  Saved successfully · ID: {analysisId}
                </p>
              )}
            </div>
          </div>

          {/* ATS Score */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-700 bg-slate-800 p-6 text-center">
              <Target className="mx-auto mb-2 h-7 w-7 text-blue-400" />

              <p className="text-sm text-slate-400">
                ATS Compatibility Score
              </p>

              <h3 className={`mt-2 text-5xl font-bold ${getScoreColor(analysis.atsScore)}`}>
                {analysis.atsScore}
                <span className="text-2xl">/100</span>
              </h3>

              <p className={`mt-2 text-sm ${getScoreColor(analysis.atsScore)}`}>
                {getScoreLabel(analysis.atsScore)}
              </p>

              <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-700">
                <div
                  className={`h-full rounded-full transition-all ${
                    analysis.atsScore >= 80
                      ? "bg-green-400"
                      : analysis.atsScore >= 60
                      ? "bg-yellow-400"
                      : "bg-red-400"
                  }`}
                  style={{
                    width: `${Math.min(100, Math.max(0, analysis.atsScore))}%`,
                  }}
                />
              </div>
            </div>

            <div className="rounded-xl border border-slate-700 bg-slate-800 p-6 text-center">
              <TrendingUp className="mx-auto mb-2 h-7 w-7 text-purple-400" />

              <p className="text-sm text-slate-400">
                Experience Level
              </p>

              <h3 className="mt-4 text-2xl font-bold text-white">
                {analysis.experienceLevel}
              </h3>
            </div>
          </div>

          {/* Summary */}
          <div className="rounded-xl border border-slate-700 bg-slate-800 p-5">
            <h3 className="mb-3 font-bold text-white">
              Professional Summary
            </h3>

            <p className="leading-7 text-slate-300">
              {analysis.summary}
            </p>
          </div>

          {/* Skills */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-slate-700 bg-slate-800 p-5">
              <h3 className="mb-4 font-bold text-white">
                Technical Skills
              </h3>

              <div className="flex flex-wrap gap-2">
                {analysis.skills.technical.length > 0 ? (
                  analysis.skills.technical.map((skill, index) => (
                    <span
                      key={`${skill}-${index}`}
                      className="rounded-lg bg-blue-500/10 px-3 py-2 text-sm text-blue-300"
                    >
                      {skill}
                    </span>
                  ))
                ) : (
                  <p className="text-sm text-slate-500">
                    No technical skills identified.
                  </p>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-slate-700 bg-slate-800 p-5">
              <h3 className="mb-4 font-bold text-white">
                Soft Skills
              </h3>

              <div className="flex flex-wrap gap-2">
                {analysis.skills.soft.length > 0 ? (
                  analysis.skills.soft.map((skill, index) => (
                    <span
                      key={`${skill}-${index}`}
                      className="rounded-lg bg-purple-500/10 px-3 py-2 text-sm text-purple-300"
                    >
                      {skill}
                    </span>
                  ))
                ) : (
                  <p className="text-sm text-slate-500">
                    No soft skills identified.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Strengths */}
          <div className="rounded-xl border border-green-500/20 bg-green-500/5 p-5">
            <h3 className="mb-4 flex items-center gap-2 font-bold text-green-400">
              <ShieldCheck className="h-5 w-5" />
              Strengths
            </h3>

            <ul className="space-y-2 text-slate-300">
              {analysis.strengths.map((item, index) => (
                <li key={index}>✓ {item}</li>
              ))}
            </ul>
          </div>

          {/* Weaknesses */}
          <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-5">
            <h3 className="mb-4 font-bold text-red-400">
              Areas to Improve
            </h3>

            <ul className="space-y-2 text-slate-300">
              {analysis.weaknesses.map((item, index) => (
                <li key={index}>• {item}</li>
              ))}
            </ul>
          </div>

          {/* Recommendations */}
          <div className="rounded-xl border border-yellow-500/20 bg-yellow-500/5 p-5">
            <h3 className="mb-4 flex items-center gap-2 font-bold text-yellow-400">
              <Lightbulb className="h-5 w-5" />
              AI Recommendations
            </h3>

            <ul className="space-y-3 text-slate-300">
              {analysis.recommendations.map((item, index) => (
                <li key={index} className="flex gap-2">
                  <span className="text-yellow-400">→</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

