"use server";

import { createProject } from "@/lib/db/queries/projects";
import { revalidatePath } from "next/cache";
import { z } from "zod";

// Schema for project creation validation
const projectSchema = z.object({
  name: z.string().min(1, "Project name is required"),
  description: z.string().optional(),
  status: z.string().optional(),
});

type ActionState = {
  error?: string;
  success?: string;
};

export async function createProjectAction(
  prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  try {
    // Validate form data
    const validatedFields = projectSchema.safeParse({
      name: formData.get("name"),
      description: formData.get("description"),
      status: formData.get("status") || "active",
    });

    if (!validatedFields.success) {
      return {
        error: validatedFields.error.errors[0].message,
      };
    }

    const teamId = Number(formData.get("teamId"));
    if (isNaN(teamId)) {
      return {
        error: "Invalid team ID",
      };
    }

    // Create the project
    await createProject(teamId, validatedFields.data);

    // Revalidate the page to show the new project
    revalidatePath(`/teams/${teamId}`);

    return {
      success: "Project created successfully",
    };
  } catch (error) {
    console.error("Error creating project:", error);
    return {
      error: "Failed to create project. Please try again.",
    };
  }
}
