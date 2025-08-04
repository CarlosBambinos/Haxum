import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

interface FileUploadProps {
  onUpload: (files: File[]) => void;
  accept?: string;
  maxSize?: number;
  multiple?: boolean;
  disabled?: boolean;
  className?: string;
  children?: React.ReactNode;
}

interface UploadProgress {
  [key: string]: number;
}

export default function FileUpload({
  onUpload,
  accept = ".pdf,.jpg,.jpeg,.png",
  maxSize = 10 * 1024 * 1024, // 10MB
  multiple = true,
  disabled = false,
  className,
  children,
}: FileUploadProps) {
  const [uploadProgress, setUploadProgress] = useState<UploadProgress>({});
  const [isDragActive, setIsDragActive] = useState(false);

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        onUpload(acceptedFiles);
      }
    },
    [onUpload]
  );

  const { getRootProps, getInputProps, isDragAccept, isDragReject } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png'],
    },
    maxSize,
    multiple,
    disabled,
    onDragEnter: () => setIsDragActive(true),
    onDragLeave: () => setIsDragActive(false),
  });

  const borderColor = isDragAccept
    ? "border-success"
    : isDragReject
    ? "border-error"
    : isDragActive
    ? "border-copper"
    : "border-copper/50";

  return (
    <div className={cn("w-full", className)}>
      <div
        {...getRootProps()}
        className={cn(
          "border-2 border-dashed rounded-lg p-6 text-center transition-all duration-200 cursor-pointer",
          borderColor,
          isDragActive ? "bg-copper/5" : "hover:border-copper",
          disabled && "opacity-50 cursor-not-allowed"
        )}
      >
        <input {...getInputProps()} />
        
        {children || (
          <div className="space-y-4">
            <div className="flex justify-center">
              <i className="fas fa-cloud-upload-alt text-4xl text-copper"></i>
            </div>
            
            <div>
              <p className="text-gray-300 mb-2">
                {isDragActive
                  ? "Déposez les fichiers ici..."
                  : "Glissez vos fichiers ici ou cliquez pour sélectionner"}
              </p>
              <p className="text-sm text-gray-400">
                PDF, JPG, PNG - Max {Math.round(maxSize / (1024 * 1024))}MB par fichier
              </p>
            </div>
            
            <Button
              type="button"
              className="bg-copper hover:bg-light-copper text-white"
              disabled={disabled}
            >
              Sélectionner des fichiers
            </Button>
          </div>
        )}
      </div>

      {/* Upload Progress */}
      {Object.keys(uploadProgress).length > 0 && (
        <div className="mt-4 space-y-2">
          {Object.entries(uploadProgress).map(([fileName, progress]) => (
            <div key={fileName} className="space-y-1">
              <div className="flex justify-between text-sm">
                <span className="text-gray-300 truncate">{fileName}</span>
                <span className="text-copper">{Math.round(progress)}%</span>
              </div>
              <Progress value={progress} className="h-1" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
