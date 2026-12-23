import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <nav className="flex items-center justify-between px-8 py-6">
        <h1 className="text-2xl font-bold text-blue-400">
          AI Resume Analyzer
        </h1>

        <div className="flex gap-4">
          <Link href="/login">Login</Link>
          <Link
            href="/register"
            className="rounded-lg bg-blue-600 px-4 py-2"
          >
            Get Started
          </Link>
        </div>
      </nav>

      <section className="flex min-h-[75vh] flex-col items-center justify-center px-6 text-center">
        <h2 className="max-w-3xl text-5xl font-bold">
          Make Your CV Smarter with AI
        </h2>

        <p className="mt-6 max-w-xl text-lg text-slate-400">
          Analyze your resume, evaluate ATS compatibility,
          and discover opportunities to improve your profile.
        </p>

        <Link
          href="/register"
          className="mt-8 rounded-lg bg-blue-600 px-8 py-3 font-semibold hover:bg-blue-700"
        >
          Analyze My CV
        </Link>
      </section>
    </main>
  );
}
