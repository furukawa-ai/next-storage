"use client";

import { use } from "react";
import Image from "next/image";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { ImageType } from "@/lib/db/schema";
import { Check } from "lucide-react";
import { ImgCardContext } from "@/hooks/image-card-context";
import { SearchResults } from "@/lib/embed";
import { cn } from "@/lib/utils";

export function ImagePreview({
  image,
  urlPromise,
  className = "",
}: {
  image: ImageType | SearchResults[number];
  urlPromise: string | Promise<string>;
  className?: string;
}) {
  let url: string;
  if (typeof urlPromise === "string") {
    url = urlPromise;
  } else {
    url = use(urlPromise);
  }

  const context = use(ImgCardContext);
  if (!context) throw new Error("ImagePreview must be used in ImgCardProvider");
  const { handleClickImageCard, selectedImageCards } = context;

  return (
    <div
      className={cn(
        "relative cursor-pointer overflow-hidden text-center outline-destructive outline-0 hover:outline-2",
        className
      )}
      onClick={() => handleClickImageCard(image.id)}
    >
      <AspectRatio
        ratio={image.width / image.height}
        className="relative bg-muted"
      >
        <Image
          src={url}
          alt={`img-${image.id}`}
          fill
          className="object-cover"
        />
        {selectedImageCards.includes(image.id) && (
          <Check className="absolute size-5 bg-destructive text-destructive-foreground" />
        )}
      </AspectRatio>
    </div>
  );
}
