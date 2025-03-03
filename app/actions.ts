"use server";

import { generateDownloadUrl } from "@/lib/s3";

export async function getPresignedUrlByFileNameAction(fileName: string) {
  return await generateDownloadUrl(fileName);
}
