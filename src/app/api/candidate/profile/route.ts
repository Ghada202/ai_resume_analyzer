
import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function PUT(request: NextRequest) {
  try {
    // 1. Verify authentication
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { message: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    if (session.role !== "CANDIDATE") {
      return NextResponse.json(
        { message: "Access denied." },
        { status: 403 }
      );
    }

    // 2. Read request body
    const body = await request.json();

    const {
      name,
      phone,
      location,
      headline,
      bio,
      linkedinUrl,
      websiteUrl,
    } = body;

    // 3. Validate required name
    if (typeof name !== "string" || !name.trim()) {
      return NextResponse.json(
        { message: "Full name is required." },
        { status: 400 }
      );
    }

    const fields = {
      phone: { value: phone, max: 30 },
      location: { value: location, max: 100 },
      headline: { value: headline, max: 150 },
      bio: { value: bio, max: 1000 },
      linkedinUrl: { value: linkedinUrl, max: 300 },
      websiteUrl: { value: websiteUrl, max: 300 },
    };

    for (const [field, config] of Object.entries(fields)) {
      if (
        config.value !== undefined &&
        config.value !== null &&
        typeof config.value !== "string"
      ) {
        return NextResponse.json(
          { message: `Invalid value for ${field}.` },
          { status: 400 }
        );
      }

      if (
        typeof config.value === "string" &&
        config.value.length > config.max
      ) {
        return NextResponse.json(
          { message: `${field} is too long.` },
          { status: 400 }
        );
      }
    }

    // 4. Validate optional URLs
    function validateUrl(value: unknown) {
      if (typeof value !== "string" || !value.trim()) {
        return true;
      }

      try {
        const url = new URL(value.trim());
        return url.protocol === "http:" || url.protocol === "https:";
      } catch {
        return false;
      }
    }

    if (!validateUrl(linkedinUrl) || !validateUrl(websiteUrl)) {
      return NextResponse.json(
        { message: "Please provide valid HTTP or HTTPS URLs." },
        { status: 400 }
      );
    }

    // 5. Update candidate profile
    const updatedUser = await prisma.user.update({
      where: {
        id: session.userId,
      },
      data: {
        name: name.trim(),
        phone: typeof phone === "string" ? phone.trim() || null : null,
        location: typeof location === "string" ? location.trim() || null : null,
        headline: typeof headline === "string" ? headline.trim() || null : null,
        bio: typeof bio === "string" ? bio.trim() || null : null,
        linkedinUrl:
          typeof linkedinUrl === "string"
            ? linkedinUrl.trim() || null
            : null,
        websiteUrl:
          typeof websiteUrl === "string"
            ? websiteUrl.trim() || null
            : null,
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
      },
    });

    return NextResponse.json({
      message: "Profile updated successfully.",
      user: updatedUser,
    });
  } catch (error) {
    console.error("Profile update error:", error);

    return NextResponse.json(
      { message: "An unexpected error occurred while updating your profile." },
      { status: 500 }
    );
  }
}
