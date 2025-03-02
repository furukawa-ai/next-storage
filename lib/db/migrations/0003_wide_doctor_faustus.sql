ALTER TABLE "image_storages" RENAME TO "images";--> statement-breakpoint
ALTER TABLE "images" DROP CONSTRAINT "image_storages_project_id_projects_id_fk";
--> statement-breakpoint
ALTER TABLE "images" ADD CONSTRAINT "images_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE no action ON UPDATE no action;