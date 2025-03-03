import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Home } from "lucide-react";

export default async function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-68px)] p-4">
      <h1 className="text-4xl font-bold text-gray-900 mb-4">
        Project Not Found
      </h1>
      <p className="text-gray-500 text-center mb-8">
        The project you're looking for doesn't exist or you don't have access to
        it.
      </p>
      <Button asChild>
        <Link href={`/teams`} className="flex items-center">
          <Home className="mr-2 h-4 w-4" />
          Go to Teams
        </Link>
      </Button>
    </div>
  );
}
