
import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";

import SignOutButton from "@/components/auth/SignOutButton";
import ResumeUpload from "@/components/resume/ResumeUpload";
import ProfileEditor from "@/components/profile/ProfileEditor";

import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// Main page: Suspense boundary for dynamic data
export default function CandidateDashboard() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
          <p className="text-slate-400 animate-pulse">
            Loading your dashboard...
          </p>
        </div>
      }
    >
      <CandidateDashboardContent />
    </Suspense>
  );
}

// Dynamic server component
async function CandidateDashboardContent() {
  // 1. Authentication and authorization
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  if (session.role !== "CANDIDATE") {
    redirect("/admin/dashboard");
  }

  // 2. Retrieve candidate information
  const user = await prisma.user.findUnique({
    where: {
      id: session.userId,
    },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      location: true,
      headline: true,
      bio: true,
      linkedinUrl: true,
      websiteUrl: true,

      resumes: {
        orderBy: {
          createdAt: "desc",
        },
        select: {
          id: true,
          fileName: true,
          fileSize: true,
          createdAt: true,

          analyses: {
            orderBy: {
              createdAt: "desc",
            },
            select: {
              id: true,
              atsScore: true,
              summary: true,
              experienceLevel: true,
              createdAt: true,
            },
          },
        },
      },
    },
  });

  if (!user) {
    redirect("/login");
  }

  // 3. Calculate statistics
  const allAnalyses = user.resumes
    .flatMap((resume) =>
      resume.analyses.map((analysis) => ({
        ...analysis,
        resumeName: resume.fileName,
      }))
    )
    .sort(
      (a, b) =>
        b.createdAt.getTime() - a.createdAt.getTime()
    );

  const totalResumes = user.resumes.length;
  const totalAnalyses = allAnalyses.length;

  const scores = allAnalyses
    .map((analysis) => analysis.atsScore)
    .filter((score): score is number => score !== null);

  const averageScore =
    scores.length > 0
      ? Math.round(
          scores.reduce((total, score) => total + score, 0) /
            scores.length
        )
      : null;

  const recentAnalyses = allAnalyses.slice(0, 5);

  const formatDate = (date: Date) =>
    new Intl.DateTimeFormat("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(date);

  // 4. Render dashboard
  return (
    <main className="min-h-screen bg-slate-950 text-white flex">

      {/* Sidebar */}
      <aside className="hidden md:flex w-64 flex-col border-r border-slate-800 bg-slate-900 p-6">
        <h1 className="text-2xl font-bold text-blue-400 mb-10">
          AI Resume Analyzer
        </h1>

        <nav className="space-y-3">
          <Link
            href="/dashboard"
            className="block rounded-lg bg-blue-600 p-3"
          >
            Dashboard
          </Link>

          <Link
            href="#upload"
            className="block rounded-lg p-3 hover:bg-slate-800 transition"
          >
            Upload Resume
          </Link>

          <Link
            href="#history"
            className="block rounded-lg p-3 hover:bg-slate-800 transition"
          >
            My Analyses
          </Link>

          <Link
            href="#profile"
            className="block rounded-lg p-3 hover:bg-slate-800 transition"
          >
            My Profile
          </Link>
        </nav>

        <div className="mt-auto">
          <SignOutButton />
        </div>
      </aside>

      {/* Main Content */}
      <section className="flex-1 min-w-0 p-6 md:p-10">

        {/* Header */}
        <header className="flex flex-wrap justify-between items-center gap-4 mb-10">
          <div>
            <h2 className="text-3xl font-bold">
              Welcome, {user.name}
            </h2>

            <p className="mt-2 text-slate-400">
              Manage your resumes and improve your career opportunities.
            </p>
          </div>

          <div className="rounded-xl border border-slate-700 bg-slate-900 px-4 py-3">
            <p className="text-sm text-slate-400">
              Account role
            </p>
            <p className="font-semibold text-blue-400">
              CANDIDATE
            </p>
          </div>
        </header>

        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 mb-10">

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <p className="text-slate-400">Resumes Uploaded</p>
            <h3 className="mt-3 text-4xl font-bold">
              {totalResumes}
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Total uploaded resumes
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <p className="text-slate-400">Analyses Completed</p>
            <h3 className="mt-3 text-4xl font-bold">
              {totalAnalyses}
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Completed AI analyses
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <p className="text-slate-400">Average ATS Score</p>
            <h3 className="mt-3 text-4xl font-bold text-blue-400">
              {averageScore !== null ? `${averageScore}%` : "--"}
            </h3>
            <p className="mt-2 text-sm text-slate-500">
              Based on analyses with an ATS score
            </p>
          </div>

        </div>

        {/* Resume Upload */}
        <section
          id="upload"
          className="mb-8 rounded-2xl border border-blue-900 bg-slate-900 p-6 md:p-8"
        >
          <div className="mb-6">
            <h3 className="text-2xl font-bold mb-3">
              Analyze Your Resume with AI
            </h3>

            <p className="text-slate-400">
              Upload your CV to evaluate its quality, calculate its ATS score,
              identify improvement opportunities and receive personalized recommendations.
            </p>
          </div>

          <ResumeUpload />
        </section>

        {/* Analysis History */}
        <section
          id="history"
          className="rounded-2xl border border-slate-800 bg-slate-900 p-6"
        >
          <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
            <div>
              <h3 className="text-xl font-bold">
                Recent Analyses
              </h3>
              <p className="text-sm text-slate-400 mt-1">
                Your latest AI-powered resume evaluations
              </p>
            </div>

            <span className="text-sm text-slate-400">
              {totalAnalyses} total
            </span>
          </div>

          {recentAnalyses.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-slate-400">
                No resume analyses yet.
              </p>

              <p className="mt-2 text-sm text-slate-500">
                Upload your first resume to see your analysis history here.
              </p>

              <Link
                href="#upload"
                className="inline-block mt-5 rounded-lg bg-blue-600 px-5 py-2 hover:bg-blue-500 transition"
              >
                Upload Your First Resume
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {recentAnalyses.map((analysis) => (
                <div
                  key={analysis.id}
                  className="rounded-xl border border-slate-800 bg-slate-950 p-5"
                >
                  <div className="flex flex-wrap justify-between items-start gap-4">

                    <div className="min-w-0 flex-1">
                      <h4 className="font-semibold break-words">
                        {analysis.resumeName}
                      </h4>

                      <p className="text-sm text-slate-500 mt-2">
                        {formatDate(analysis.createdAt)}
                        {analysis.experienceLevel
                          ? ` • ${analysis.experienceLevel}`
                          : ""}
                      </p>

                      {analysis.summary && (
                        <p className="text-sm text-slate-400 mt-3 line-clamp-2">
                          {analysis.summary}
                        </p>
                      )}
                    </div>

                    <div className="text-right shrink-0">
                      <p className="text-2xl font-bold text-blue-400">
                        {analysis.atsScore !== null
                          ? `${Math.round(analysis.atsScore)}%`
                          : "--"}
                      </p>
                      <p className="text-xs text-slate-500">
                        ATS Score
                      </p>
                    </div>

                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Editable Candidate Profile */}
        <div id="profile" className="mt-8">
          <ProfileEditor
            user={{
              name: user.name,
              email: user.email,
              phone: user.phone,
              location: user.location,
              headline: user.headline,
              bio: user.bio,
              linkedinUrl: user.linkedinUrl,
              websiteUrl: user.websiteUrl,
            }}
          />
        </div>

        {/* Footer */}
        <footer className="mt-10 text-center text-sm text-slate-500">
          AI Resume Analyzer © 2026
        </footer>

      </section>
    </main>
  );
}

