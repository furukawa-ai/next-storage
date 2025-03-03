import { readFileSync } from "fs";
import { VoyageAIClient } from "voyageai";

// Type definitions for multimodal embedding inputs and outputs
interface MultimodalInput {
  text: string;
  image: Buffer;
}

interface EmbeddingResult {
  embeddings: number[][];
  usage: {
    total_tokens: number;
  };
}

/**
 * Generates embeddings for text and image pairs using VoyageAI's multimodal model
 *
 * @param inputs - Array of [text, imageBuffer] pairs to generate embeddings for
 * @param model - The VoyageAI model to use (defaults to "voyage-multimodal-3")
 * @param apiKey - Optional API key (will use VOYAGE_API_KEY environment variable if not provided)
 * @returns Promise resolving to embedding results containing vector representations
 */
export async function generateEmbedding(
  inputs: [string, Buffer][],
  model: string = "voyage-multimodal-3",
  apiKey?: string
): Promise<EmbeddingResult> {
  // Initialize the VoyageAI client
  const voyageClient = new VoyageAIClient(apiKey ? { apiKey } : {});

  // Convert the input format from [string, Buffer][] to the format expected by the SDK
  // Using type assertion to bypass TypeScript's type checking for the SDK's complex types
  // The actual format expected by the VoyageAI API may change, so check their documentation
  const formattedInputs = inputs.map(([text, image]) => {
    return {
      type: "multimodal",
      content: [
        { type: "text", text },
        { type: "image", image: image.toString("base64") },
      ],
    };
  });

  // Generate embeddings using the multimodalEmbed method with type assertion
  const result = await voyageClient.multimodalEmbed({
    inputs: formattedInputs as any,
    model,
  });

  // Transform the response to match our expected output format
  // Ensure we handle undefined values properly
  const embeddings = result.data?.map((item) => item.embedding || []) || [];

  return {
    embeddings: embeddings as number[][],
    usage: {
      total_tokens: result.usage?.totalTokens || 0,
    },
  };
}

/**
 * Helper function to load an image from a file path as a Buffer
 *
 * @param imagePath - Path to the image file
 * @returns Buffer containing the image data
 */
export function loadImageBuffer(imagePath: string): Buffer {
  return readFileSync(imagePath);
}

// Example usage:
//
// import { generateEmbedding, loadImageBuffer } from 'lib/embed';
//
// async function example() {
//   try {
//     // Load image from file
//     const imageBuffer = loadImageBuffer('path/to/image.jpg');
//
//     // Create input array with text and image pairs
//     const inputs = [
//       ["This is a banana.", imageBuffer]
//     ];
//
//     // Generate embeddings
//     const result = await generateEmbedding(inputs);
//     console.log(result.embeddings);
//
//     // Use embeddings for similarity search, classification, etc.
//   } catch (error) {
//     console.error('Error generating embeddings:', error);
//   }
// }
