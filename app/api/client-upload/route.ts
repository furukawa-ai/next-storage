import { getUser } from "@/lib/db/queries/users";
import { uploadAndStoreImage } from "@/lib/s3";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const user = await getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get projectId from search params
    const url = new URL(req.url);
    const projectId = url.searchParams.get("projectId");

    if (!projectId) {
      return NextResponse.json(
        { error: "Project ID is required" },
        { status: 400 }
      );
    }

    const { fileName, contentType, fileSize } = await req.json();
    if (!fileName || !contentType || !fileSize) {
      return NextResponse.json(
        { error: "Missing required file information" },
        { status: 400 }
      );
    }

    const result = await uploadAndStoreImage(
      parseInt(projectId),
      fileName,
      contentType,
      fileSize
    );

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error generating upload URL:", error);
    return NextResponse.json(
      { error: "Failed to generate upload URL" },
      { status: 500 }
    );
  }
}
