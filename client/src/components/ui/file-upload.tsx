import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { Button } from "@/components/ui/button";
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

export default function FileUpload({
  onUpload,
  accept = ".pdf,.jpg,.jpeg,.png",
  maxSize = 5 * 1024 * 1024, // 5MB
  multiple = true,
  disabled = false,
  className,
  children,
}: FileUploadProps) {
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      setUploadedFiles(acceptedFiles);
      onUpload(acceptedFiles);
    },
    [onUpload]
  );

  const { getRootProps, getInputProps, isDragActive, fileRejections } = useDropzone({
    onDrop,
    accept: accept.split(",").reduce((acc, ext) => {
      acc[ext.trim()] = [];
      return acc;
    }, {} as Record<string, string[]>),
    maxSize,
    multiple,
    disabled,
  });

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  return (
    <div className="w-full">
      <div
        {...getRootProps()}
        className={cn(
          "border-2 border-dashed rounded-lg p-4 text-center cursor-pointer transition-colors",
          isDragActive ? "border-copper bg-copper/10" : "border-gray-600 hover:border-copper/50",
          disabled && "opacity-50 cursor-not-allowed",
          className
        )}
      >
        <input {...getInputProps()} />
        
        {children || (
          <div className="space-y-2">
            <div className="flex justify-center">
              <i className={`fas fa-cloud-upload-alt text-2xl ${isDragActive ? "text-copper" : "text-gray-400"}`}></i>
            </div>
            <div className="text-sm text-gray-300">
              {isDragActive ? (
                <p>Déposez les fichiers ici...</p>
              ) : (
                <p>
                  Glissez-déposez vos fichiers ici ou{" "}
                  <span className="text-copper font-medium">cliquez pour parcourir</span>
                </p>
              )}
            </div>
            <p className="text-xs text-gray-500">
              Formats acceptés: {accept} • Taille max: {formatFileSize(maxSize)}
            </p>
          </div>
        )}
      </div>

      {/* File Rejections */}
      {fileRejections.length > 0 && (
        <div className="mt-2 space-y-1">
          {fileRejections.map(({ file, errors }) => (
            <div key={file.name} className="text-xs text-red-400">
              {file.name}: {errors.map((e) => e.message).join(", ")}
            </div>
          ))}
        </div>
      )}

      {/* Uploaded Files */}
      {uploadedFiles.length > 0 && (
        <div className="mt-3 space-y-2">
          <p className="text-xs font-medium text-gray-300">Fichiers uploadés:</p>
          {uploadedFiles.map((file, index) => (
            <div
              key={index}
              className="flex items-center justify-between p-2 bg-dark-grey rounded border border-gray-600"
            >
              <div className="flex items-center space-x-2">
                <i className="fas fa-file text-copper text-sm"></i>
                <div>
                  <p className="text-sm text-white truncate max-w-[200px]">{file.name}</p>
                  <p className="text-xs text-gray-400">{formatFileSize(file.size)}</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <i className="fas fa-check-circle text-green-500 text-sm"></i>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    const newFiles = uploadedFiles.filter((_, i) => i !== index);
                    setUploadedFiles(newFiles);
                  }}
                  className="text-gray-400 hover:text-red-400 p-1 h-auto"
                >
                  <i className="fas fa-times text-xs"></i>
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}