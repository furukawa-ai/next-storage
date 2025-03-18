export function getPythonCode(apiEndpoint: string, projectId: string, teamId: string): string {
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

export function getTypescriptCode(apiEndpoint: string, projectId: string, teamId: string): string {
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

export function getCurlCode(apiEndpoint: string, projectId: string, teamId: string): string {
    return `curl -X POST '${apiEndpoint}' \\
  -F 'files=@image.jpg' \\
  -F 'projectId=${projectId}' \\
  -F 'teamId=${teamId}'`;
}

export const responseFormatExample = `{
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