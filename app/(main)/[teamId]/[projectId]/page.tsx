import { getImagesForProject, getProjectById } from "@/lib/db/queries";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Download, Trash2, Upload } from "lucide-react";
import { ImageUploader } from "./image-uploader";
import Image from "next/image";
import { ImageStorage } from "@/lib/db/schema";
import { DeleteImageButton } from "./delete-image-button";

export default async function ProjectPage({
  params,
}: {
  params: { teamId: string; projectId: string };
}) {
  const teamId = Number(params.teamId);
  const projectId = Number(params.projectId);

  // Fetch project details and images
  const project = await getProjectById(projectId);
  const images = await getImagesForProject(projectId);

  if (!project) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            Project not found
          </h1>
          <p className="text-gray-500">
            The project you're looking for doesn't exist or you don't have
            access to it.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{project.name}</h1>
          <p className="text-gray-500">
            {project.description || "No description"}
          </p>
        </div>
        <ImageUploader teamId={teamId} projectId={projectId} />
      </div>

      {images.length === 0 ? (
        <div className="text-center py-12 border-2 border-dashed border-gray-300 rounded-lg">
          <h2 className="text-xl font-medium text-gray-900 mb-2">
            No images yet
          </h2>
          <p className="text-gray-500 mb-6">
            Upload your first image to get started
          </p>
          <ImageUploader teamId={teamId} projectId={projectId} />
        </div>
      ) : (
        <div>
          <h2 className="text-xl font-semibold mb-4">
            Project Images ({images.length})
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {images.map((image) => (
              <ImageCard
                key={image.id}
                image={image}
                teamId={teamId}
                projectId={projectId}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function ImageCard({
  image,
  teamId,
  projectId,
}: {
  image: ImageStorage;
  teamId: number;
  projectId: number;
}) {
  return (
    <Card className="overflow-hidden flex flex-col">
      <div className="relative aspect-square w-full overflow-hidden">
        <Image
          src={image.url}
          alt={image.name}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        />
      </div>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm truncate" title={image.name}>
          {image.name}
        </CardTitle>
      </CardHeader>
      <CardContent className="pb-2 pt-0">
        <p className="text-xs text-gray-500">
          {image.size
            ? `${(image.size / 1024 / 1024).toFixed(2)} MB`
            : "Unknown size"}
        </p>
        <p className="text-xs text-gray-500">
          {new Date(image.createdAt).toLocaleDateString()}
        </p>
      </CardContent>
      <CardFooter className="flex justify-between mt-auto">
        <a
          href={image.url}
          download={image.name}
          target="_blank"
          rel="noopener noreferrer"
          className="text-gray-500 hover:text-gray-700"
        >
          <Download className="h-4 w-4" />
        </a>
        <DeleteImageButton
          imageId={image.id}
          teamId={teamId}
          projectId={projectId}
        />
      </CardFooter>
    </Card>
  );
}
