import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Code } from "lucide-react";
export function CodeSnippetDialog({
  apiEndpoint,
  projectId,
  teamId,
}: {
  apiEndpoint: string;
  projectId: string;
  teamId: string;
}) {
  const pythonCode = getPythonCode(apiEndpoint, projectId, teamId);
  const typescriptCode = getTypescriptCode(apiEndpoint, projectId, teamId);
  const curlCode = getCurlCode(apiEndpoint, projectId, teamId);


  return (
    <Dialog>
      <DialogTrigger asChild >
        <Button variant="default" >
          <span className="mr-2">Code Snippets</span>
          <Code className="w-4 h-4" />
        </Button>
      </DialogTrigger>
      < DialogContent className="sm:w-full sm:max-w-4xl max-h-[95vh] overflow-y-auto" >
        <DialogHeader>
          <DialogTitle>Code Snippets </DialogTitle>
          <DialogDescription>
            Use these code snippets to upload images with anomaly detection.
          </DialogDescription>
        </DialogHeader>
        < Tabs defaultValue="python" className="w-full" >
          <TabsList className="grid w-full grid-cols-3" >
            <TabsTrigger value="python" > Python </TabsTrigger>
            < TabsTrigger value="typescript" > TypeScript </TabsTrigger>
            < TabsTrigger value="curl" > cURL </TabsTrigger>
          </TabsList>
          < TabsContent value="python" className="mt-4" >
            <div className="bg-slate-100 p-4 rounded-md" >
              <pre className="text-sm overflow-x-auto whitespace-pre-wrap break-words" >
                <code>{pythonCode} </code>
              </pre>
            </div>
          </TabsContent>
          < TabsContent value="typescript" className="mt-4" >
            <div className="bg-slate-100 p-4 rounded-md" >
              <pre className="text-sm overflow-x-auto whitespace-pre-wrap break-words" >
                <code>{typescriptCode} </code>
              </pre>
            </div>
          </TabsContent>
          < TabsContent value="curl" className="mt-4" >
            <div className="bg-slate-100 p-4 rounded-md" >
              <pre className="text-sm overflow-x-auto whitespace-pre-wrap break-words" >
                <code>{curlCode} </code>
              </pre>
            </div>
          </TabsContent>
        </Tabs>
        < div className="text-sm text-muted-foreground mt-4" >
          <p className="font-medium" > Response Format: </p>
          < pre className="bg-slate-100 p-2 rounded mt-1 text-xs whitespace-pre-wrap break-words" >
            {responseFormatExample}
          </pre>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function getPythonCode(apiEndpoint: string, projectId: string, teamId: string): string {
  return `import requests

# File to upload
files = {'files': ('image.jpg', open('image.jpg', 'rb'))}

# Send POST request to the API endpoint
url = '${apiEndpoint}'
response = requests.post(url, files=files, data={'projectId': '${projectId}', 'teamId': '${teamId}'})

# Handle response
if response.status_code == 200:
    result = response.json()
    print('Upload successful:', result)
else:
    print('Upload failed:', response.text)`;
}

function getTypescriptCode(apiEndpoint: string, projectId: string, teamId: string): string {
  return `const url = '${apiEndpoint}'

// Using fetch API
async function uploadImage(file: File) {
  const formData = new FormData();
  formData.append('files', file);
  formData.append('projectId', '${projectId}');
  formData.append('teamId', '${teamId}');

  try {
    const response = await fetch(url, {method: 'POST', body: formData});
    if (!response.ok) throw new Error(\`HTTP error! status: \${response.status}\`)

    const result = await response.json();
    return result;
  } catch (error) {
    console.error('Upload failed:', error);
    throw error;
  }
}`;
}

function getCurlCode(apiEndpoint: string, projectId: string, teamId: string): string {
  return `curl -X POST '${apiEndpoint}' \\
  -F 'files=@image.jpg' \\
  -F 'projectId=${projectId}' \\
  -F 'teamId=${teamId}'`;
}

const responseFormatExample = `{
  "message": "Files uploaded successfully",
  "images": [
    {
      "id": "...",
      "name": "image.jpg",
      "autoLabel": "PASS" | "FAIL",
      // other image properties
    }
  ]
}`; 