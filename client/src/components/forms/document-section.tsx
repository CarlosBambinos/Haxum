import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import FileUpload from "@/components/ui/file-upload";
import type { Document } from "@shared/schema";

interface DocumentSectionProps {
  projectId: string;
  stepNumber: number;
  documents: {
    category: string;
    title: string;
    description: string;
    required: boolean;
  }[];
}

export default function DocumentSection({ projectId, stepNumber, documents }: DocumentSectionProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [uploadingCategory, setUploadingCategory] = useState<string | null>(null);

  // Fetch documents for this step
  const { data: uploadedDocuments = [] } = useQuery({
    queryKey: ["/api/projects", projectId, "documents"],
    enabled: !!projectId,
    retry: false,
  });

  // Upload document mutation
  const uploadDocumentMutation = useMutation({
    mutationFn: async ({ files, category }: { files: File[]; category: string }) => {
      const uploadPromises = files.map(async (file) => {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("stepNumber", stepNumber.toString());
        formData.append("documentCategory", category);

        const response = await fetch(`/api/projects/${projectId}/documents`, {
          method: "POST",
          body: formData,
          credentials: "include",
        });

        if (!response.ok) {
          throw new Error(`Upload failed: ${response.statusText}`);
        }

        return response.json();
      });

      return Promise.all(uploadPromises);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects", projectId, "documents"] });
      setUploadingCategory(null);
      toast({
        title: "Documents uploadés",
        description: "Vos documents ont été uploadés avec succès.",
      });
    },
    onError: (error) => {
      setUploadingCategory(null);
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Erreur",
        description: "Impossible d'uploader les documents.",
        variant: "destructive",
      });
    },
  });

  // Delete document mutation
  const deleteDocumentMutation = useMutation({
    mutationFn: async (documentId: string) => {
      const response = await fetch(`/api/documents/${documentId}`, {
        method: "DELETE",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error(`Delete failed: ${response.statusText}`);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects", projectId, "documents"] });
      toast({
        title: "Document supprimé",
        description: "Le document a été supprimé avec succès.",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Erreur",
        description: "Impossible de supprimer le document.",
        variant: "destructive",
      });
    },
  });

  const handleFileUpload = (files: File[], category: string) => {
    setUploadingCategory(category);
    uploadDocumentMutation.mutate({ files, category });
  };

  const handleDeleteDocument = (documentId: string) => {
    deleteDocumentMutation.mutate(documentId);
  };

  const getDocumentsForCategory = (category: string): Document[] => {
    if (!Array.isArray(uploadedDocuments)) return [];
    return uploadedDocuments.filter((doc: Document) => doc.documentCategory === category);
  };

  return (
    <Card className="bg-medium-grey border-gray-600">
      <CardHeader>
        <CardTitle className="text-white flex items-center">
          <i className="fas fa-folder-open text-copper mr-2"></i>
          Documents Justificatifs
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {documents.map((docType) => {
          const categoryDocs = getDocumentsForCategory(docType.category);
          const isUploading = uploadingCategory === docType.category;
          
          return (
            <div key={docType.category} className="border border-gray-600 rounded-lg p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h4 className="font-medium text-white flex items-center">
                    {docType.title}
                    {docType.required && (
                      <span className="ml-2 text-xs bg-red-600 text-white px-2 py-1 rounded">
                        Obligatoire
                      </span>
                    )}
                  </h4>
                  <p className="text-sm text-gray-400 mt-1">{docType.description}</p>
                </div>
              </div>

              {/* Uploaded Documents */}
              {categoryDocs.length > 0 && (
                <div className="mb-4 space-y-2">
                  {categoryDocs.map((doc: Document) => (
                    <div
                      key={doc.id}
                      className="flex items-center justify-between p-3 bg-dark-grey rounded border border-gray-600"
                    >
                      <div className="flex items-center space-x-3">
                        <i className="fas fa-file-alt text-copper"></i>
                        <div>
                          <p className="text-sm font-medium text-white">{doc.originalFileName}</p>
                          <p className="text-xs text-gray-400">
                            Nom système: {doc.fileName}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteDocument(doc.id)}
                          disabled={deleteDocumentMutation.isPending}
                          className="text-red-400 hover:text-red-300 hover:bg-red-900/20"
                        >
                          <i className="fas fa-trash text-xs"></i>
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Upload Area */}
              <div className="border-2 border-dashed border-gray-600 rounded-lg p-4">
                {isUploading ? (
                  <div className="text-center py-4">
                    <i className="fas fa-spinner fa-spin text-copper text-lg mb-2"></i>
                    <p className="text-sm text-gray-300">Upload en cours...</p>
                  </div>
                ) : (
                  <FileUpload
                    onUpload={(files) => handleFileUpload(files, docType.category)}
                    accept=".pdf,.jpg,.jpeg,.png"
                    maxSize={5 * 1024 * 1024}
                    className="border-none p-0"
                  >
                    <div className="text-center py-4">
                      <i className="fas fa-cloud-upload-alt text-copper text-2xl mb-2"></i>
                      <p className="text-sm text-gray-300 mb-1">
                        Cliquez pour télécharger vos documents
                      </p>
                      <p className="text-xs text-gray-500">
                        PDF, JPG, PNG • Max 5MB
                      </p>
                    </div>
                  </FileUpload>
                )}
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}