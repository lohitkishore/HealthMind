import { useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";

interface FileUploadProps {
  title: string;
  description: string;
  accept: string;
  onFileSelect: (file: File | null) => void;
  selectedFile: File | null;
}

export default function FileUpload({
  title,
  description,
  accept,
  onFileSelect,
  selectedFile,
}: FileUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] || null;
    onFileSelect(file);
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleRemove = () => {
    onFileSelect(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-gray-700">
        {title}
      </label>
      
      <Card 
        className={`border-2 border-dashed cursor-pointer transition-colors hover:border-primary ${
          selectedFile ? "border-primary bg-primary/5" : "border-gray-300"
        }`}
        onClick={handleClick}
      >
        <CardContent className="pt-6 pb-6">
          <div className="text-center">
            <svg
              className="mx-auto h-12 w-12 text-gray-400"
              stroke="currentColor"
              fill="none"
              viewBox="0 0 48 48"
            >
              <path
                d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <div className="mt-4">
              {selectedFile ? (
                <div>
                  <p className="text-sm font-medium text-primary">
                    {selectedFile.name}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {(selectedFile.size / 1024).toFixed(1)} KB
                  </p>
                </div>
              ) : (
                <p className="text-sm text-gray-600">
                  Click to upload or drag and drop
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
      
      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        onChange={handleFileChange}
        className="hidden"
      />
      
      <div className="text-sm text-gray-500">{description}</div>
      
      {selectedFile && (
        <button
          onClick={handleRemove}
          className="text-sm text-red-600 hover:text-red-800"
        >
          Remove file
        </button>
      )}
    </div>
  );
}
