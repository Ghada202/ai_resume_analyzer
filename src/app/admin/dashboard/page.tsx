
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

import AdminDashboardClient from "./AdminDashboardClient";

// Allow dynamic data to be rendered at request time
export const instant = false;

export default async function AdminDashboardPage() {
  // 1. Verify administrator session
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  if (session.role !== "ADMIN") {
    redirect("/dashboard");
  }

  // 2. Retrieve platform statistics from PostgreSQL
  const [
    totalUsers,
    totalCandidates,
    totalAdmins,
    totalResumes,
    analyzedResumes,
    pendingResumes,
    averageResult,
    recentUsers,
    registrationRecords,
  ] = await Promise.all([
    prisma.user.count(),

    prisma.user.count({
      where: { role: "CANDIDATE" },
    }),

    prisma.user.count({
      where: { role: "ADMIN" },
    }),

    prisma.resume.count(),

    prisma.resume.count({
      where: {
        analyses: {
          some: {},
        },
      },
    }),

    prisma.resume.count({
      where: {
        analyses: {
          none: {},
        },
      },
    }),

    prisma.resumeAnalysis.aggregate({
      where: {
        atsScore: {
          not: null,
        },
      },
      _avg: {
        atsScore: true,
      },
    }),

    prisma.user.findMany({
      orderBy: {
        createdAt: "desc",
      },
      take: 10,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    }),

    prisma.user.findMany({
      where: {
        createdAt: {
          gte: (() => {
            const date = new Date();
            date.setUTCHours(0, 0, 0, 0);
            date.setUTCDate(date.getUTCDate() - 29);
            return date;
          })(),
        },
      },
      select: {
        createdAt: true,
      },
    }),
  ]);

  // 3. Prepare recent users
  const users = recentUsers.map((user) => ({
    ...user,
    createdAt: user.createdAt.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }),
  }));

  // 4. Prepare registration chart data
  const startDate = new Date();
  startDate.setUTCHours(0, 0, 0, 0);
  startDate.setUTCDate(startDate.getUTCDate() - 29);

  const registrationMap = new Map<string, number>();

  for (const user of registrationRecords) {
    const dateKey = user.createdAt.toISOString().slice(0, 10);

    registrationMap.set(
      dateKey,
      (registrationMap.get(dateKey) ?? 0) + 1
    );
  }

  const registrationData = Array.from(
    { length: 30 },
    (_, index) => {
      const date = new Date(startDate);
      date.setUTCDate(date.getUTCDate() + index);

      const dateKey = date.toISOString().slice(0, 10);

      return {
        date: dateKey,
        label: date.toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          timeZone: "UTC",
        }),
        count: registrationMap.get(dateKey) ?? 0,
      };
    }
  );

  // 5. Resume analytics
  const resumeStats = {
    totalResumes,
    analyzedResumes,
    pendingResumes,
    failedResumes: null,
    averageScore: averageResult._avg.atsScore,
  };

  // 6. Dashboard statistics
  const stats = {
    totalUsers,
    totalCandidates,
    totalAdmins,
  };

  // 7. System health
  const systemHealth = {
    database: "operational" as const,
    backend: "operational" as const,
    aiService: "unknown" as const,
    storage: "unknown" as const,
  };

  // 8. Render dashboard
  return (
    <AdminDashboardClient
      stats={stats}
      users={users}
      registrationData={registrationData}
      resumeStats={resumeStats}
      systemHealth={systemHealth}
      adminName="Administrator"
    />
  );
}


