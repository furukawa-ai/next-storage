"use server";

import { labels } from "@/lib/db/schema";
import { createInsertSchema } from "drizzle-zod";
import { upsertLabel, deleteLabel } from "@/lib/db/queries/labels";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export async function deleteLabelAction(id: string) {
  const { projectId } = await deleteLabel(parseInt(id));
  revalidatePath(`/teams/[teamId]/projects/${projectId}/labels`, "page");
  return;
}

export async function createLabelForm(
  prevState: { error: string; name?: string; color?: string },
  formData: FormData
) {
  const teamId = parseInt(formData.get("teamId") as string);
  const result = createInsertSchema(labels).safeParse({
    id: formData.get("id") ? Number(formData.get("id")) : undefined,
    name: formData.get("name"),
    color: formData.get("color"),
    projectId: Number(formData.get("projectId")),
  });

  if (!result.success) {
    // return { error: result.error.flatten().fieldErrors };
    return {
      error: result.error.errors[0].message,
      name: prevState.name,
      color: prevState.color,
    };
  }

  const { projectId } = await upsertLabel(result.data);
  redirect(`/teams/${teamId}/projects/${projectId}/labels`);
}
