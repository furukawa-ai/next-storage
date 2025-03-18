import { createImage } from "@/lib/db/queries/images";
import { getUser } from "@/lib/db/queries/users";
import { ImageType, AutoLabelType } from "@/lib/db/schema";
import { generateEmbeddingFromBuffer } from "@/lib/embed";
import { saveFileToS3 } from "@/lib/s3";
import { localOutlierFactor, type Point } from "@/lib/lof-logic";
import sizeOf from "image-size";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const user = await getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get search params
    const searchParams = request.nextUrl.searchParams;
    const anodet = searchParams.get("anodet") === "true";
    const k = searchParams.get("k") ? parseInt(searchParams.get("k")!) : 5;
    const th = searchParams.get("th") ? parseFloat(searchParams.get("th")!) : 1.5;

    const formData = await request.formData();
    const uploadedFiles = formData.getAll("files");
    const projectId = formData.get("projectId");
    const teamId = formData.get("teamId");

    if (!uploadedFiles || uploadedFiles.length === 0) {
      return NextResponse.json({ error: "No files received" }, { status: 400 });
    }

    if (!projectId || isNaN(Number(projectId))) {
      return NextResponse.json(
        { error: "Valid projectId is required" },
        { status: 400 }
      );
    }

    if (!teamId) {
      return NextResponse.json(
        { error: "Valid teamId is required" },
        { status: 400 }
      );
    }

    const imageRecords: ImageType[] = [];
    const embeddings: Point[] = [];

    // First pass: Process files and collect embeddings
    await Promise.all(
      uploadedFiles.map(async (file) => {
        if (!(file instanceof File)) return;

        const buffer = Buffer.from(await file.arrayBuffer());
        const { width, height } = sizeOf(buffer);
        const embedding = await generateEmbeddingFromBuffer(buffer);

        embeddings.push(embedding);

        const { key } = await saveFileToS3(file.name, buffer, file.type);

        const imageRecord = await createImage({
          projectId: Number(projectId),
          name: file.name,
          key,
          width,
          height,
          embedding,
          autoLabel: anodet ? undefined : null // We'll update this later if anodet is true
        });

        imageRecords.push(imageRecord);
      })
    );

    // Second pass: If anomaly detection is enabled, process the embeddings
    if (anodet && embeddings.length > 0) {
      const { outliers } = localOutlierFactor(embeddings, k, th);

      // Update image records with auto labels based on LOF results
      for (let i = 0; i < imageRecords.length; i++) {
        const autoLabel = outliers.includes(i) ? AutoLabelType.FAIL : AutoLabelType.PASS;
        // Update the local record
        imageRecords[i].autoLabel = autoLabel;

        // Update the database record
        await createImage({
          ...imageRecords[i],
          autoLabel
        });
      }
    }

    return NextResponse.json({
      message: "Files uploaded successfully",
      images: imageRecords,
    });
  } catch (error) {
    console.error("Upload error details:", {
      error,
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined
    });
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Error uploading files" },
      { status: 500 }
    );
  }
}

// Set config to disable the default body parser
export const config = {
  api: {
    bodyParser: false,
  },
};
