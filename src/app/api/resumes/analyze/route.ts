import { NextRequest, NextResponse } from "next/server";
import { readFile } from "fs/promises";
import path from "path";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { analyzeResumePdf } from "@/lib/ai/resume-analyzer";

export async function POST(request: NextRequest) {
  try {
    // 1. Verify candidate session
    const session = await getSession();

    if (!session || session.role !== "CANDIDATE") {
      return NextResponse.json(
        { error: "Accès non autorisé." },
        { status: 401 }
      );
    }

    // 2. Verify candidate account
    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: { id: true, role: true },
    });

    if (!user || user.role !== "CANDIDATE") {
      return NextResponse.json(
        { error: "Compte candidat introuvable." },
        { status: 403 }
      );
    }

    // 3. Retrieve resume ID
    const body = await request.json();
    const resumeId = body.resumeId;

    if (typeof resumeId !== "string" || !resumeId.trim()) {
      return NextResponse.json(
        { error: "Identifiant du CV invalide." },
        { status: 400 }
      );
    }

    // 4. Retrieve resume belonging to current candidate
    const resume = await prisma.resume.findFirst({
      where: {
        id: resumeId,
        userId: user.id,
      },
      select: {
        id: true,
        fileName: true,
        fileUrl: true,
        fileSize: true,
        mimeType: true,
      },
    });

    if (!resume) {
      return NextResponse.json(
        { error: "CV introuvable ou accès refusé." },
        { status: 404 }
      );
    }

    // 5. Validate PDF
    if (
      resume.mimeType !== "application/pdf" ||
      resume.fileSize <= 0 ||
      resume.fileSize > 5 * 1024 * 1024
    ) {
      return NextResponse.json(
        { error: "Format ou taille du CV invalide." },
        { status: 400 }
      );
    }

    const fileName = path.basename(resume.fileUrl);

    if (
      fileName !== resume.fileUrl.split("/").pop() ||
      !/^[a-f0-9-]+\.pdf$/i.test(fileName)
    ) {
      return NextResponse.json(
        { error: "Chemin du fichier invalide." },
        { status: 400 }
      );
    }

    // 6. Read PDF from local storage
    const filePath = path.join(
      process.cwd(),
      "public",
      "uploads",
      "resumes",
      fileName
    );

    const pdfBuffer = await readFile(filePath);

    if (pdfBuffer.subarray(0, 5).toString() !== "%PDF-") {
      return NextResponse.json(
        { error: "Le fichier PDF est invalide." },
        { status: 400 }
      );
    }

    // 7. Analyze resume with Gemini
    const analysis = await analyzeResumePdf(
      pdfBuffer,
      resume.fileName
    );

    // 8. Save analysis in PostgreSQL
    const savedAnalysis = await prisma.resumeAnalysis.create({
      data: {
        resumeId: resume.id,
        atsScore: analysis.atsScore,
        summary: analysis.summary,

        // Combine technical and soft skills
        extractedSkills: [
          ...analysis.skills.technical,
          ...analysis.skills.soft,
        ],

        strengths: analysis.strengths,
        weaknesses: analysis.weaknesses,
        recommendations: analysis.recommendations,
        experienceLevel: analysis.experienceLevel,
      },
    });

    // 9. Return saved analysis
    return NextResponse.json(
      {
        message: "Analyse IA terminée et sauvegardée avec succès.",
        resumeId: resume.id,
        analysisId: savedAnalysis.id,
        analysis,
        createdAt: savedAnalysis.createdAt,
      },
      { status: 200 }
    );

  } catch (error) {
    const apiError = error as {
      message?: string;
      status?: number;
      code?: string;
      type?: string;
    };

    console.error("========== RESUME AI ERROR ==========");
    console.error("Message:", apiError.message);
    console.error("Status:", apiError.status);
    console.error("Code:", apiError.code);
    console.error("Type:", apiError.type);
    console.error("Full error:", error);
    console.error("======================================");

    return NextResponse.json(
      {
        error:
          process.env.NODE_ENV === "development"
            ? apiError.message || "Unknown AI analysis error"
            : "Une erreur est survenue pendant l'analyse IA.",
      },
      { status: 500 }
    );
  }
}
