import { createImage, deleteImage } from "@/lib/db/queries/images";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

// Initialize S3 client with Supabase S3-compatible storage
const s3Client = new S3Client({
  region: "auto",
  endpoint: process.env.S3_URL,
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY || "",
    secretAccessKey: process.env.S3_SECRET_KEY || "",
  },
  forcePathStyle: true, // Required for Supabase Storage
});

/**
 * Generate a presigned URL for uploading a file to S3
 */
export async function generateUploadUrl(
  fileName: string,
  contentType: string,
  expiresIn = 3600
) {
  const key = `${Date.now()}-${fileName}`;

  const command = new PutObjectCommand({
    Bucket: process.env.S3_BUCKET_NAME,
    Key: key,
    ContentType: contentType,
  });

  try {
    const signedUrl = await getSignedUrl(s3Client, command, { expiresIn });
    return {
      signedUrl,
      key,
    };
  } catch (error) {
    console.error("Error generating upload URL:", error);
    throw new Error("Failed to generate upload URL");
  }
}

/**
 * Generate a presigned URL for downloading a file from S3
 */
export async function generateDownloadUrl(key: string, expiresIn = 3600) {
  const command = new GetObjectCommand({
    Bucket: process.env.S3_BUCKET_NAME,
    Key: key,
  });

  try {
    const signedUrl = await getSignedUrl(s3Client, command, { expiresIn });
    return signedUrl;
  } catch (error) {
    console.error("Error generating download URL:", error);
    throw new Error("Failed to generate download URL");
  }
}

/**
 * Delete a file from S3
 */
export async function deleteFileFromS3(key: string) {
  const command = new DeleteObjectCommand({
    Bucket: process.env.S3_BUCKET_NAME,
    Key: key,
  });

  try {
    await s3Client.send(command);
    return true;
  } catch (error) {
    console.error("Error deleting file from S3:", error);
    throw new Error("Failed to delete file from S3");
  }
}

/**
 * Extract the key from a full S3 URL
 */
export function extractKeyFromUrl(url: string): string {
  try {
    const urlObj = new URL(url);
    // Remove the leading slash if present
    const pathname = urlObj.pathname.startsWith("/")
      ? urlObj.pathname.substring(1)
      : urlObj.pathname;

    // For paths like /storage/v1/s3/object/bucket-name/key
    const parts = pathname.split("/");
    if (
      parts.includes("object") &&
      parts.length > parts.indexOf("object") + 2
    ) {
      // Skip 'object' and bucket name to get the key
      return parts.slice(parts.indexOf("object") + 2).join("/");
    }

    return pathname;
  } catch (error) {
    console.error("Error extracting key from URL:", error);
    return url;
  }
}

/**
 * Upload a file to S3 and store its metadata in the database
 */
export async function uploadAndStoreImage(
  projectId: number,
  fileName: string,
  contentType: string,
  fileSize: number
) {
  try {
    const { signedUrl, key } = await generateUploadUrl(fileName, contentType);

    const image = await createImage(projectId, {
      name: fileName,
      key,
      size: fileSize,
      mimeType: contentType,
    });

    return { image, uploadUrl: signedUrl };
  } catch (error) {
    console.error("Error uploading and storing image:", error);
    throw new Error("Failed to upload and store image");
  }
}

/**
 * Delete an image from S3 and update the database
 */
export async function deleteImageWithFile(imageId: number, key: string) {
  try {
    // Delete the file from S3
    await deleteFileFromS3(key);

    // Update the database
    await deleteImage(imageId);

    return true;
  } catch (error) {
    console.error("Error deleting image with file:", error);
    throw new Error("Failed to delete image with file");
  }
}

/**
 * Get a temporary download URL for an image
 */
export async function getImageDownloadUrl(key: string, expiresIn = 3600) {
  try {
    // Generate a download URL
    return await generateDownloadUrl(key, expiresIn);
  } catch (error) {
    console.error("Error getting image download URL:", error);
    throw new Error("Failed to get image download URL");
  }
}

/**
 * Save a file directly to S3 (for server-side uploads)
 */
export async function saveFileToS3(
  fileName: string,
  fileBuffer: Buffer,
  contentType: string
) {
  const key = `${Date.now()}-${fileName}`;
  const Bucket = process.env.S3_BUCKET_NAME;

  const command = new PutObjectCommand({
    Bucket,
    Key: key,
    Body: fileBuffer,
    ContentType: contentType,
  });

  await s3Client.send(command);

  return {
    key,
    url: `${process.env.S3_URL?.replace(/\/$/, "")}/${Bucket}/${key}`,
  };
}
