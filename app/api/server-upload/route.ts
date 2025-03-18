import { createImage, getImagesForProject } from "@/lib/db/queries/images";
import { getUser } from "@/lib/db/queries/users";
import { ImageType, AutoLabelType } from "@/lib/db/schema";
import { generateEmbeddingFromBuffer } from "@/lib/embed";
import { saveFileToS3 } from "@/lib/s3";
import { localOutlierFactor, identifyOutliers, type Point } from "@/lib/lof-logic";
import sizeOf from "image-size";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const searchParamsSchema = z.object({
  autoLabel: z.enum(["anodet", "llm"]).optional(),
  k: z.preprocess(
    (val) => (val ? parseInt(String(val)) : 5),
    z.number().int().min(1).max(20)
  ).default(5),
  th: z.preprocess(
    (val) => (val ? parseFloat(String(val)) : 1.5),
    z.number().min(0.1).max(10)
  ).default(1.5),
  limit: z.preprocess(
    (val) => (val ? parseInt(String(val)) : 200),
    z.number().int().min(1).max(1000)
  ).default(200)
});

export async function POST(request: NextRequest) {
  try {
    const user = await getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Parse and validate search params
    const searchParamsResult = searchParamsSchema.safeParse(Object.fromEntries(request.nextUrl.searchParams));
    if (!searchParamsResult.success) {
      return NextResponse.json({
        error: "Invalid search parameters",
        details: searchParamsResult.error.errors
      }, { status: 400 });
    }

    const { autoLabel, k, th, limit } = searchParamsResult.data;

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

    const images = await getImagesForProject(Number(projectId), limit);
    let embeddings: Point[] = images.filter((image) => image.embedding).map((image) => image.embedding!);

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
          autoLabel: null // We'll update this later if autoLabel is specified
        });

        imageRecords.push(imageRecord);
      })
    );

    // Second pass: If anomaly detection is enabled, process the embeddings
    if (autoLabel === "anodet" && embeddings.length > 0) {
      const lofScores = localOutlierFactor(embeddings, k);
      const { outliers } = identifyOutliers(lofScores, th);

      // Update image records with auto labels based on LOF results
      for (let i = 0; i < imageRecords.length; i++) {
        const autoLabelValue = outliers.includes(i) ? AutoLabelType.FAIL : AutoLabelType.PASS;
        // Update the local record
        imageRecords[i].autoLabel = autoLabelValue;

        // Update the database record
        await createImage({
          ...imageRecords[i],
          autoLabel: autoLabelValue
        });
      }
    }
    // TODO: Handle LLM auto-labeling case when implemented
    else if (autoLabel === "llm") {
      // LLM-based labeling logic will be implemented here
      console.log("LLM auto-labeling not yet implemented");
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
