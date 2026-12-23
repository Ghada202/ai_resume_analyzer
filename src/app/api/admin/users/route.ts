
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import bcrypt from "bcryptjs";

// ===============================
// ADMIN AUTHENTICATION
// ===============================

async function isAdmin() {
  const session = await getSession();

  if (!session || session.role !== "ADMIN") {
    return false;
  }

  const admin = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      role: true,
    },
  });

  return !!admin && admin.role === "ADMIN" ;
}

// ===============================
// GET USERS
// Search, filter and pagination
// ===============================

export async function GET(request: NextRequest) {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json(
        { message: "Unauthorized." },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);

    const search = searchParams.get("search")?.trim() || "";
    const role = searchParams.get("role") || "ALL";

    const requestedPage = Number(searchParams.get("page") || 1);
    const page =
      Number.isSafeInteger(requestedPage) && requestedPage > 0
        ? requestedPage
        : 1;

    const pageSize = 10;
    
    // Validate role filter
    if (!["ALL", "ADMIN", "CANDIDATE"].includes(role)) {
      return NextResponse.json(
        { message: "Invalid role filter." },
        { status: 400 }
      );
    }

    // Build database filters
    const where = {
      ...(role !== "ALL" && {
        role: role as "ADMIN" | "CANDIDATE",
      }),

      ...(search && {
        OR: [
          {
            name: {
              contains: search,
              mode: "insensitive" as const,
            },
          },
          {
            email: {
              contains: search,
              mode: "insensitive" as const,
            },
          },
        ],
      }),
    };

    // Fetch users and count simultaneously
    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          createdAt: true,
        },
        orderBy: {
          createdAt: "desc",
        },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),

      prisma.user.count({ where }),
    ]);

    return NextResponse.json({
      users: users.map((user) => ({
        ...user,
        createdAt: user.createdAt.toISOString(),
      })),
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    });

  } catch (error) {
    console.error("Fetch users error:", error);

    return NextResponse.json(
      { message: "Unable to load users." },
      { status: 500 }
    );
  }
}

// ===============================
// CREATE USER
// ===============================

export async function POST(request: NextRequest) {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json(
        { message: "Unauthorized." },
        { status: 403 }
      );
    }

    const body = await request.json();

    const name =
      typeof body.name === "string"
        ? body.name.trim()
        : "";

    const email =
      typeof body.email === "string"
        ? body.email.trim().toLowerCase()
        : "";

    const password = body.password;
    const role = body.role;

    // Validate required fields
    if (!name || !email || !password) {
      return NextResponse.json(
        { message: "All fields are required." },
        { status: 400 }
      );
    }

    if (name.length > 100) {
      return NextResponse.json(
        { message: "Name cannot exceed 100 characters." },
        { status: 400 }
      );
    }

    // Validate email
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { message: "Invalid email address." },
        { status: 400 }
      );
    }

    // Validate password
    if (
      typeof password !== "string" ||
      password.length < 8 ||
      password.length > 72
    ) {
      return NextResponse.json(
        { message: "Password must contain between 8 and 72 characters." },
        { status: 400 }
      );
    }

    // Validate role
    if (role !== "ADMIN" && role !== "CANDIDATE") {
      return NextResponse.json(
        { message: "Invalid user role." },
        { status: 400 }
      );
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user in PostgreSQL
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    return NextResponse.json(
      {
        message: "User created successfully.",
        user: {
          ...user,
          createdAt: user.createdAt.toISOString(),
        },
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("Create user error:", error);

    // Handle duplicate email
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { message: "This email is already registered." },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { message: "Unable to create user." },
      { status: 500 }
    );
  }
}
