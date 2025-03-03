import {
  getImageById,
  getImagesForProject,
  getProjectById,
  getUser,
} from "@/lib/db/queries";
import { deleteImageWithFile, uploadAndStoreImage } from "@/lib/s3";
import { NextRequest, NextResponse } from "next/server";

// POST /api/projects/[projectId]/images - Generate upload URL
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ projectId: string }> }
) {
  try {
    // Authenticate user
    const user = await getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { projectId } = await params;
    if (isNaN(parseInt(projectId))) {
      return NextResponse.json(
        { error: "Invalid project ID" },
        { status: 400 }
      );
    }

    // Check if project exists
    const project = await getProjectById(parseInt(projectId));
    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    // Get file details from request
    const { fileName, contentType, fileSize } = await req.json();

    if (!fileName || !contentType || !fileSize) {
      return NextResponse.json(
        { error: "Missing required file information" },
        { status: 400 }
      );
    }

    // Generate upload URL and store image metadata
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

// GET /api/projects/[projectId]/images - List all images for a project
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ projectId: string }> }
) {
  try {
    // Authenticate user
    const user = await getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { projectId } = await params;
    if (isNaN(parseInt(projectId))) {
      return NextResponse.json(
        { error: "Invalid project ID" },
        { status: 400 }
      );
    }

    // Check if project exists
    const project = await getProjectById(parseInt(projectId));
    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    // Get all images for the project
    const images = await getImagesForProject(parseInt(projectId));

    return NextResponse.json({ images });
  } catch (error) {
    console.error("Error fetching images:", error);
    return NextResponse.json(
      { error: "Failed to fetch images" },
      { status: 500 }
    );
  }
}

// DELETE /api/projects/[projectId]/images/[imageId] - Delete an image
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ projectId: string }> }
) {
  try {
    // Authenticate user
    const user = await getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { projectId } = await params;
    if (isNaN(parseInt(projectId))) {
      return NextResponse.json(
        { error: "Invalid project ID" },
        { status: 400 }
      );
    }

    // Extract image ID from URL
    const url = new URL(req.url);
    const imageId = url.searchParams.get("imageId");

    if (!imageId) {
      return NextResponse.json(
        { error: "Image ID is required" },
        { status: 400 }
      );
    }

    // Get image details
    const image = await getImageById(parseInt(imageId));
    if (!image) {
      return NextResponse.json({ error: "Image not found" }, { status: 404 });
    }

    // Check if image belongs to the specified project
    if (image.projectId !== parseInt(projectId)) {
      return NextResponse.json(
        { error: "Image does not belong to this project" },
        { status: 403 }
      );
    }

    // Delete image from S3 and update database
    await deleteImageWithFile(parseInt(imageId), image.key);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting image:", error);
    return NextResponse.json(
      { error: "Failed to delete image" },
      { status: 500 }
    );
  }
}
