import { createImage } from "@/lib/db/queries/images";
import { getUser } from "@/lib/db/queries/users";
import { ImageType } from "@/lib/db/schema";
import { generateEmbeddingFromBuffer } from "@/lib/embed";
import { saveFileToS3 } from "@/lib/s3";
import sizeOf from "image-size";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const user = await getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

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

    // for (const file of uploadedFiles) {
    //   if (!(file instanceof File)) {
    //     continue;
    //   }

    //   // Convert File to Buffer
    //   const buffer = Buffer.from(await file.arrayBuffer());
    //   const { width, height } = sizeOf(buffer);

    //   // Save file to S3
    //   const { key } = await saveFileToS3(file.name, buffer, file.type);

    //   const embedding = await generateEmbeddingFromBuffer(buffer);

    //   // Save image information to database
    //   const imageRecord = await createImage({
    //     projectId: Number(projectId),
    //     name: file.name,
    //     key,
    //     size: buffer.length,
    //     mimeType: file.type,
    //     width,
    //     height,
    //     embedding,
    //   });

    //   imageRecords.push(imageRecord);
    // }

    await Promise.all(
      uploadedFiles.map(async (file) => {
        if (!(file instanceof File)) return;

        const buffer = Buffer.from(await file.arrayBuffer());
        const { width, height } = sizeOf(buffer);

        const { key } = await saveFileToS3(file.name, buffer, file.type);

        const embedding = await generateEmbeddingFromBuffer(buffer);

        const imageRecord = await createImage({
          projectId: Number(projectId),
          name: file.name,
          key,
          width,
          height,
          embedding,
        });

        imageRecords.push(imageRecord);
      })
    );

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
