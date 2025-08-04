import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import FileUpload from "@/components/ui/file-upload";
import type { Document } from "@shared/schema";

interface BorrowingCapacityFormProps {
  data: any;
  onChange: (data: any) => void;
  projectId?: string;
}

export default function BorrowingCapacityForm({ data, onChange, projectId }: BorrowingCapacityFormProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    monthlyIncome: data.monthlyIncome || "",
    otherIncome: data.otherIncome || "",
    monthlyExpenses: data.monthlyExpenses || "",
    currentLoans: data.currentLoans || "",
    personalContribution: data.personalContribution || "",
    loanDuration: data.loanDuration || "25",
    interestRate: data.interestRate || "3.5",
    ...data,
  });

  const updateData = (updates: any) => {
    const newData = { ...formData, ...updates };
    setFormData(newData);
    onChange(newData);
  };

  // Calculate borrowing capacity
  const monthlyIncomeTotal = parseFloat(formData.monthlyIncome || "0") + parseFloat(formData.otherIncome || "0");
  const monthlyExpensesTotal = parseFloat(formData.monthlyExpenses || "0") + parseFloat(formData.currentLoans || "0");
  const maxMonthlyPayment = Math.max(0, monthlyIncomeTotal * 0.33 - monthlyExpensesTotal);
  const personalContribution = parseFloat(formData.personalContribution || "0");
  const loanDuration = parseInt(formData.loanDuration || "25");
  const interestRate = parseFloat(formData.interestRate || "3.5") / 100 / 12;
  
  let borrowingCapacity = 0;
  if (maxMonthlyPayment > 0 && interestRate > 0) {
    borrowingCapacity = maxMonthlyPayment * ((1 - Math.pow(1 + interestRate, -loanDuration * 12)) / interestRate);
  }
  
  const totalBudget = borrowingCapacity + personalContribution;

  // Fetch documents for this step
  const { data: documents = [] } = useQuery({
    queryKey: ["/api/projects", projectId, "documents"],
    queryParams: { step: 1 },
    enabled: !!projectId,
    retry: false,
  });

  // Upload document mutation
  const uploadDocumentMutation = useMutation({
    mutationFn: async ({ files, category }: { files: File[]; category: string }) => {
      const uploadPromises = files.map(async (file) => {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("stepNumber", "1");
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

  const generatePDFReport = () => {
    // TODO: Implement PDF generation
    alert("Génération du rapport PDF en cours de développement...");
  };

  const handleFileUpload = (files: File[], category: string) => {
    if (projectId) {
      uploadDocumentMutation.mutate({ files, category });
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Income Section */}
        <Card className="bg-medium-grey border-gray-600">
          <CardHeader>
            <CardTitle className="text-white flex items-center">
              <i className="fas fa-plus-circle text-success mr-2"></i>
              Revenus Mensuels
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="monthlyIncome" className="text-gray-300">
                Salaire net mensuel (€)
              </Label>
              <Input
                id="monthlyIncome"
                type="number"
                value={formData.monthlyIncome}
                onChange={(e) => updateData({ monthlyIncome: e.target.value })}
                className="bg-dark-grey border-gray-600 text-white"
                placeholder="3500"
              />
              {projectId && (
                <div className="mt-2">
                  <FileUpload
                    onUpload={(files) => handleFileUpload(files, "revenus_mensuels")}
                    accept=".pdf,.jpg,.jpeg,.png"
                    maxSize={5 * 1024 * 1024}
                    className="border-dashed border-copper/30"
                  >
                    <div className="text-center py-2">
                      <i className="fas fa-upload text-copper text-sm mb-1"></i>
                      <p className="text-xs text-gray-400">
                        Justificatifs de revenus (fiches de paie)
                      </p>
                    </div>
                  </FileUpload>
                </div>
              )}
            </div>
            <div>
              <Label htmlFor="otherIncome" className="text-gray-300">
                Autres revenus (locatifs, primes, etc.) (€)
              </Label>
              <Input
                id="otherIncome"
                type="number"
                value={formData.otherIncome}
                onChange={(e) => updateData({ otherIncome: e.target.value })}
                className="bg-dark-grey border-gray-600 text-white"
                placeholder="500"
              />
            </div>
          </CardContent>
        </Card>

        {/* Expenses Section */}
        <Card className="bg-medium-grey border-gray-600">
          <CardHeader>
            <CardTitle className="text-white flex items-center">
              <i className="fas fa-minus-circle text-error mr-2"></i>
              Charges Mensuelles
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="monthlyExpenses" className="text-gray-300">
                Charges fixes (loyer, assurances, etc.) (€)
              </Label>
              <Input
                id="monthlyExpenses"
                type="number"
                value={formData.monthlyExpenses}
                onChange={(e) => updateData({ monthlyExpenses: e.target.value })}
                className="bg-dark-grey border-gray-600 text-white"
                placeholder="1200"
              />
              {projectId && (
                <div className="mt-2">
                  <FileUpload
                    onUpload={(files) => handleFileUpload(files, "charges_fixes")}
                    accept=".pdf,.jpg,.jpeg,.png"
                    maxSize={5 * 1024 * 1024}
                    className="border-dashed border-copper/30"
                  >
                    <div className="text-center py-2">
                      <i className="fas fa-upload text-copper text-sm mb-1"></i>
                      <p className="text-xs text-gray-400">
                        Justificatifs de charges (quittances, factures)
                      </p>
                    </div>
                  </FileUpload>
                </div>
              )}
            </div>
            <div>
              <Label htmlFor="currentLoans" className="text-gray-300">
                Crédits en cours (€)
              </Label>
              <Input
                id="currentLoans"
                type="number"
                value={formData.currentLoans}
                onChange={(e) => updateData({ currentLoans: e.target.value })}
                className="bg-dark-grey border-gray-600 text-white"
                placeholder="300"
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Loan Parameters */}
      <Card className="bg-medium-grey border-gray-600">
        <CardHeader>
          <CardTitle className="text-white flex items-center">
            <i className="fas fa-sliders-h text-copper mr-2"></i>
            Paramètres du Prêt
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <Label htmlFor="personalContribution" className="text-gray-300">
              Apport personnel (€)
            </Label>
            <Input
              id="personalContribution"
              type="number"
              value={formData.personalContribution}
              onChange={(e) => updateData({ personalContribution: e.target.value })}
              className="bg-dark-grey border-gray-600 text-white"
              placeholder="50000"
            />
            {projectId && (
              <div className="mt-2">
                <FileUpload
                  onUpload={(files) => handleFileUpload(files, "apport_personnel")}
                  accept=".pdf,.jpg,.jpeg,.png"
                  maxSize={5 * 1024 * 1024}
                  className="border-dashed border-copper/30"
                >
                  <div className="text-center py-2">
                    <i className="fas fa-upload text-copper text-sm mb-1"></i>
                    <p className="text-xs text-gray-400">
                      Justificatifs d'apport (relevés, certificats)
                    </p>
                  </div>
                </FileUpload>
              </div>
            )}
          </div>
          <div>
            <Label htmlFor="loanDuration" className="text-gray-300">
              Durée du prêt (années)
            </Label>
            <Input
              id="loanDuration"
              type="number"
              value={formData.loanDuration}
              onChange={(e) => updateData({ loanDuration: e.target.value })}
              className="bg-dark-grey border-gray-600 text-white"
              placeholder="25"
            />
          </div>
          <div>
            <Label htmlFor="interestRate" className="text-gray-300">
              Taux d'intérêt estimé (%)
            </Label>
            <Input
              id="interestRate"
              type="number"
              step="0.1"
              value={formData.interestRate}
              onChange={(e) => updateData({ interestRate: e.target.value })}
              className="bg-dark-grey border-gray-600 text-white"
              placeholder="3.5"
            />
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      <Card className="bg-dark-grey border-copper">
        <CardHeader>
          <CardTitle className="text-white flex items-center">
            <i className="fas fa-calculator text-copper mr-2"></i>
            Résultats du Calcul
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-success mb-1">
                {maxMonthlyPayment.toLocaleString('fr-FR', { 
                  style: 'currency', 
                  currency: 'EUR',
                  maximumFractionDigits: 0 
                })}
              </div>
              <div className="text-sm text-gray-300">Mensualité maximale</div>
              <div className="text-xs text-gray-400">(33% des revenus nets)</div>
            </div>
            
            <div className="text-center">
              <div className="text-2xl font-bold text-copper mb-1">
                {borrowingCapacity.toLocaleString('fr-FR', { 
                  style: 'currency', 
                  currency: 'EUR',
                  maximumFractionDigits: 0 
                })}
              </div>
              <div className="text-sm text-gray-300">Capacité d'emprunt</div>
              <div className="text-xs text-gray-400">Sur {loanDuration} ans</div>
            </div>
            
            <div className="text-center">
              <div className="text-2xl font-bold text-warning mb-1">
                {personalContribution.toLocaleString('fr-FR', { 
                  style: 'currency', 
                  currency: 'EUR',
                  maximumFractionDigits: 0 
                })}
              </div>
              <div className="text-sm text-gray-300">Apport personnel</div>
            </div>
            
            <div className="text-center">
              <div className="text-3xl font-bold text-white mb-1">
                {totalBudget.toLocaleString('fr-FR', { 
                  style: 'currency', 
                  currency: 'EUR',
                  maximumFractionDigits: 0 
                })}
              </div>
              <div className="text-sm text-gray-300">Budget total</div>
              <div className="text-xs text-gray-400">Emprunt + Apport</div>
            </div>
          </div>

          <Separator className="my-6 bg-gray-600" />

          <div className="flex flex-col sm:flex-row gap-4">
            <Button 
              onClick={generatePDFReport}
              className="bg-copper hover:bg-light-copper text-white"
            >
              <i className="fas fa-file-pdf mr-2"></i>
              Télécharger le rapport PDF
            </Button>
            <div className="text-sm text-gray-400 flex items-center">
              <i className="fas fa-info-circle mr-2"></i>
              Les calculs sont basés sur les données saisies et sont donnés à titre indicatif.
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
