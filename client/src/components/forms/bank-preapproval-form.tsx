import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import FileUpload from "@/components/ui/file-upload";
import { apiRequest } from "@/lib/queryClient";
import type { Bank, Document } from "@shared/schema";

interface BankPreapprovalFormProps {
  projectId: string;
  data: any;
  onChange: (data: any) => void;
}

interface DocumentChecklistItem {
  id: string;
  label: string;
  required: boolean;
  status: "completed" | "pending" | "missing";
}

export default function BankPreapprovalForm({ projectId, data, onChange }: BankPreapprovalFormProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [formData, setFormData] = useState({
    ...data,
  });

  const [showAddBankForm, setShowAddBankForm] = useState(false);
  const [newBank, setNewBank] = useState({
    name: "",
    contactDate: new Date().toISOString().split('T')[0],
    notes: "",
  });

  // Document checklist
  const [documentChecklist, setDocumentChecklist] = useState<DocumentChecklistItem[]>([
    { id: "payslips", label: "3 derniers bulletins de salaire", required: true, status: "completed" },
    { id: "tax-notice", label: "Avis d'imposition N et N-1", required: true, status: "completed" },
    { id: "contribution-proof", label: "Justificatifs d'apport", required: true, status: "pending" },
    { id: "bank-statements", label: "Relevés de compte 3 mois", required: true, status: "missing" },
  ]);

  // Fetch banks for this project
  const { data: banks = [], isLoading: banksLoading } = useQuery({
    queryKey: ["/api/projects", projectId, "banks"],
    retry: false,
  });

  // Fetch documents for this project
  const { data: documents = [], isLoading: documentsLoading } = useQuery({
    queryKey: ["/api/projects", projectId, "documents"],
    retry: false,
  });

  // Create bank mutation
  const createBankMutation = useMutation({
    mutationFn: async (bankData: any) => {
      await apiRequest("POST", `/api/projects/${projectId}/banks`, bankData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects", projectId, "banks"] });
      setShowAddBankForm(false);
      setNewBank({ name: "", contactDate: new Date().toISOString().split('T')[0], notes: "" });
      toast({
        title: "Banque ajoutée",
        description: "La banque a été ajoutée avec succès.",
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
        description: "Impossible d'ajouter la banque.",
        variant: "destructive",
      });
    },
  });

  // Update bank mutation
  const updateBankMutation = useMutation({
    mutationFn: async ({ bankId, updates }: { bankId: string; updates: any }) => {
      await apiRequest("PUT", `/api/banks/${bankId}`, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects", projectId, "banks"] });
      toast({
        title: "Banque mise à jour",
        description: "Les informations ont été sauvegardées.",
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
        description: "Impossible de mettre à jour la banque.",
        variant: "destructive",
      });
    },
  });

  // Upload document mutation
  const uploadDocumentMutation = useMutation({
    mutationFn: async (files: File[]) => {
      const uploadPromises = files.map(async (file) => {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("stepNumber", "3");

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
      toast({
        title: "Documents uploadés",
        description: "Vos documents ont été uploadés avec succès.",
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
        description: "Impossible d'uploader les documents.",
        variant: "destructive",
      });
    },
  });

  const updateData = (updates: any) => {
    const newData = { ...formData, ...updates };
    setFormData(newData);
    onChange(newData);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return <Badge className="bg-success text-white">Accordé</Badge>;
      case "pending":
        return <Badge className="bg-warning text-white">En cours</Badge>;
      case "rejected":
        return <Badge className="bg-error text-white">Refusé</Badge>;
      default:
        return <Badge variant="outline" className="border-gray-600 text-gray-400">En attente</Badge>;
    }
  };

  const getProgressValue = () => {
    const approvedBanks = banks.filter((bank: Bank) => bank.status === "approved").length;
    return Math.min((approvedBanks / 2) * 100, 100);
  };

  const canCompleteStep = () => {
    const approvedBanks = banks.filter((bank: Bank) => bank.status === "approved").length;
    return approvedBanks >= 2;
  };

  const handleAddBank = () => {
    createBankMutation.mutate(newBank);
  };

  const handleBankStatusChange = (bankId: string, status: string) => {
    const updates: any = { status };
    if (status === "approved") {
      updates.responseDate = new Date().toISOString();
    }
    updateBankMutation.mutate({ bankId, updates });
  };

  const handleFileUpload = (files: File[]) => {
    uploadDocumentMutation.mutate(files);
  };

  if (banksLoading || documentsLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-copper">Chargement...</div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Progress Indicator */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-300">Progression de l'étape</span>
          <span className="text-sm font-medium text-copper">{Math.round(getProgressValue())}%</span>
        </div>
        <Progress value={getProgressValue()} className="h-2" />
        <p className="text-xs text-gray-400 mt-2">
          {banks.filter((bank: Bank) => bank.status === "approved").length}/2 banques approuvées
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Document Checklist */}
        <Card className="bg-medium-grey border-gray-600">
          <CardHeader>
            <CardTitle className="text-white flex items-center">
              <i className="fas fa-file-alt text-copper mr-2"></i>
              Documents à Préparer
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {documentChecklist.map((item) => (
              <div key={item.id} className="flex items-center space-x-3 p-3 bg-dark-grey rounded-lg">
                <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 ${
                  item.status === "completed" 
                    ? "bg-success" 
                    : item.status === "pending"
                    ? "bg-warning"
                    : "border-2 border-gray-400"
                }`}>
                  {item.status === "completed" && (
                    <i className="fas fa-check text-white text-xs"></i>
                  )}
                  {item.status === "pending" && (
                    <i className="fas fa-clock text-white text-xs"></i>
                  )}
                </div>
                <span className={`text-sm ${
                  item.status === "completed" 
                    ? "text-gray-300" 
                    : item.status === "pending"
                    ? "text-gray-300"
                    : "text-gray-400"
                }`}>
                  {item.label}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Upload Zone */}
        <Card className="bg-medium-grey border-gray-600">
          <CardHeader>
            <CardTitle className="text-white flex items-center">
              <i className="fas fa-cloud-upload-alt text-copper mr-2"></i>
              Upload Documents
            </CardTitle>
          </CardHeader>
          <CardContent>
            <FileUpload
              onUpload={handleFileUpload}
              disabled={uploadDocumentMutation.isPending}
            />
            
            {/* Uploaded Documents List */}
            {documents.length > 0 && (
              <div className="mt-6">
                <h4 className="text-sm font-medium text-gray-300 mb-3">Documents uploadés</h4>
                <div className="space-y-2">
                  {documents.map((doc: Document) => (
                    <div key={doc.id} className="flex items-center justify-between p-2 bg-dark-grey rounded">
                      <div className="flex items-center space-x-2">
                        <i className="fas fa-file text-copper"></i>
                        <span className="text-sm text-white">{doc.fileName}</span>
                      </div>
                      <span className="text-xs text-gray-400">
                        {new Date(doc.uploadedAt).toLocaleDateString('fr-FR')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Banks Tracking */}
      <Card className="bg-medium-grey border-gray-600">
        <CardHeader>
          <CardTitle className="text-white flex items-center justify-between">
            <div className="flex items-center">
              <i className="fas fa-university text-copper mr-2"></i>
              Suivi des Démarches Bancaires
            </div>
            <Button
              onClick={() => setShowAddBankForm(true)}
              className="bg-copper hover:bg-light-copper text-white"
              size="sm"
            >
              <i className="fas fa-plus mr-2"></i>
              Ajouter une banque
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {banks.map((bank: Bank) => (
            <div 
              key={bank.id} 
              className={`bg-dark-grey rounded-lg p-4 border-l-4 ${
                bank.status === "approved" 
                  ? "border-success" 
                  : bank.status === "pending"
                  ? "border-warning"
                  : bank.status === "rejected"
                  ? "border-error"
                  : "border-gray-600"
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-3">
                  <span className="font-medium text-white">{bank.name}</span>
                  {getStatusBadge(bank.status)}
                </div>
                <div className="flex items-center space-x-2">
                  <Select
                    value={bank.status}
                    onValueChange={(value) => handleBankStatusChange(bank.id, value)}
                  >
                    <SelectTrigger className="w-32 bg-medium-grey border-gray-600 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-dark-grey border-gray-600">
                      <SelectItem value="pending">En attente</SelectItem>
                      <SelectItem value="approved">Accordé</SelectItem>
                      <SelectItem value="rejected">Refusé</SelectItem>
                    </SelectContent>
                  </Select>
                  <span className="text-sm text-gray-400">
                    {bank.contactDate ? new Date(bank.contactDate).toLocaleDateString('fr-FR') : ''}
                  </span>
                </div>
              </div>
              
              {bank.status === "approved" && (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-sm mt-3">
                  <div>
                    <span className="text-gray-400">Taux:</span>
                    <span className="ml-2 font-mono text-success">
                      {bank.rate ? `${bank.rate}%` : "N/A"}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-400">Durée:</span>
                    <span className="ml-2 text-white">
                      {bank.duration ? `${bank.duration} ans` : "N/A"}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-400">Frais:</span>
                    <span className="ml-2 font-mono text-white">
                      {bank.fees ? `${bank.fees}€` : "N/A"}
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-400">Assurance:</span>
                    <span className="ml-2 font-mono text-white">
                      {bank.insurance ? `${bank.insurance}%` : "N/A"}
                    </span>
                  </div>
                </div>
              )}
              
              {bank.status === "pending" && (
                <div className="mt-2">
                  <p className="text-sm text-gray-300">Dossier en étude - Réponse attendue</p>
                  <Progress value={75} className="h-1.5 mt-2" />
                </div>
              )}
              
              {bank.notes && (
                <div className="mt-2">
                  <p className="text-sm text-gray-400">{bank.notes}</p>
                </div>
              )}
            </div>
          ))}

          {/* Add Bank Form */}
          {showAddBankForm && (
            <Card className="bg-dark-grey border-copper">
              <CardHeader>
                <CardTitle className="text-white text-lg">Ajouter une nouvelle banque</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="bankName" className="text-gray-300">
                    Nom de la banque
                  </Label>
                  <Input
                    id="bankName"
                    value={newBank.name}
                    onChange={(e) => setNewBank({ ...newBank, name: e.target.value })}
                    className="bg-medium-grey border-gray-600 text-white"
                    placeholder="BNP Paribas, Crédit Agricole..."
                  />
                </div>
                
                <div>
                  <Label htmlFor="contactDate" className="text-gray-300">
                    Date de contact
                  </Label>
                  <Input
                    id="contactDate"
                    type="date"
                    value={newBank.contactDate}
                    onChange={(e) => setNewBank({ ...newBank, contactDate: e.target.value })}
                    className="bg-medium-grey border-gray-600 text-white"
                  />
                </div>
                
                <div>
                  <Label htmlFor="notes" className="text-gray-300">
                    Notes (optionnel)
                  </Label>
                  <Textarea
                    id="notes"
                    value={newBank.notes}
                    onChange={(e) => setNewBank({ ...newBank, notes: e.target.value })}
                    className="bg-medium-grey border-gray-600 text-white"
                    placeholder="Informations supplémentaires..."
                    rows={3}
                  />
                </div>
                
                <div className="flex space-x-3">
                  <Button
                    onClick={handleAddBank}
                    disabled={!newBank.name || createBankMutation.isPending}
                    className="bg-copper hover:bg-light-copper text-white"
                  >
                    {createBankMutation.isPending ? "Ajout..." : "Ajouter"}
                  </Button>
                  <Button
                    onClick={() => setShowAddBankForm(false)}
                    variant="outline"
                    className="border-gray-600 text-gray-300 hover:bg-gray-600"
                  >
                    Annuler
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {banks.length === 0 && !showAddBankForm && (
            <div className="text-center py-8">
              <i className="fas fa-university text-4xl text-gray-600 mb-4"></i>
              <p className="text-gray-400 mb-4">Aucune banque ajoutée pour le moment</p>
              <Button
                onClick={() => setShowAddBankForm(true)}
                className="bg-copper hover:bg-light-copper text-white"
              >
                <i className="fas fa-plus mr-2"></i>
                Ajouter votre première banque
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Completion Status */}
      {canCompleteStep() && (
        <Card className="bg-success/10 border-success/30">
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-success rounded-full flex items-center justify-center">
                <i className="fas fa-check text-white text-xl"></i>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white mb-1">
                  Prêt à valider l'étape
                </h3>
                <p className="text-sm text-gray-300">
                  Vous avez obtenu {banks.filter((bank: Bank) => bank.status === "approved").length} accords de principe. 
                  Vous pouvez maintenant passer à l'étape suivante.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
