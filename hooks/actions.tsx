"use server";

import { getUser } from "@/lib/db/queries/users";
import { deleteImage, updateImage } from "@/lib/db/queries/images";
import { revalidatePath } from "next/cache";

export async function upsertImages(ids: number[], labelId: number) {
  const user = await getUser();
  if (!user) throw new Error("Unauthorized");

  await Promise.all(ids.map((id) => updateImage(id, { labelId })));
  return { success: true };
}

export async function deleteImages(
  ids: number[],
  projectId: string,
  teamId: string
) {
  const user = await getUser();
  if (!user) throw new Error("Unauthorized");

  await Promise.all(ids.map(async (id) => await deleteImage(id)));

  revalidatePath(`/teams/${teamId}/projects/${projectId}`);
  return { success: true };
}
