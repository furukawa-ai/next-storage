"use server";

import { generateDownloadUrl } from "@/lib/s3";

export async function getPresignedUrlByFileNameAction(key: string) {
  return await generateDownloadUrl(key);
}
