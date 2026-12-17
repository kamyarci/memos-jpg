import { NextResponse, type NextRequest } from "next/server";

import { getPublicPhotoPage } from "@/services/photo.service";

export async function GET(request: NextRequest) {
  const roll = Number(request.nextUrl.searchParams.get("roll") ?? "1");

  if (!Number.isSafeInteger(roll) || roll < 1 || roll > 100_000) {
    return NextResponse.json(
      { error: "Invalid roll number." },
      { status: 400 },
    );
  }

  try {
    const result = await getPublicPhotoPage(roll);

    return NextResponse.json(result, {
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Unable to load gallery roll:", error);

    return NextResponse.json(
      { error: "Unable to load photographs." },
      { status: 500 },
    );
  }
}
