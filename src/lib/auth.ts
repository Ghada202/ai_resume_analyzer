import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const secret = process.env.JWT_SECRET;

if (!secret || secret.length < 32) {
  throw new Error("JWT_SECRET must contain at least 32 characters.");
}

const secretKey = new TextEncoder().encode(secret);

export async function createSessionToken(user: {
  id: string;
  role: string;
}) {
  return new SignJWT({
    userId: user.id,
    role: user.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secretKey);
}


export async function getSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get("session")?.value;

  if (!token) {
    console.log("No session cookie found.");
    return null;
  }

  try {
    const { payload } = await jwtVerify(token, secretKey, {
      algorithms: ["HS256"],
    });

    if (
      typeof payload.userId !== "string" ||
      !["ADMIN", "CANDIDATE"].includes(String(payload.role))
    ) {
      console.log("Invalid session payload.");
      return null;
    }

    return {
      userId: payload.userId,
      role: payload.role as "ADMIN" | "CANDIDATE",
    };
  } catch (error) {
    console.error(
      "JWT verification error:",
      error instanceof Error ? error.message : error
    );

    return null;
  }
}

