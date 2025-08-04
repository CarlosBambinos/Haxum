import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import BorrowingCapacityForm from "@/components/forms/borrowing-capacity-form";
import ProjectDefinitionForm from "@/components/forms/project-definition-form";
import BankPreapprovalForm from "@/components/forms/bank-preapproval-form";
import { apiRequest } from "@/lib/queryClient";
import type { Project, ProjectStep } from "@shared/schema";

interface StepDetailProps {
  project: Project;
  step?: ProjectStep;
  stepDefinition: {
    id: number;
    title: string;
    description: string;
    icon: string;
  };
  stepNumber: number;
}

export default function StepDetail({ project, step, stepDefinition, stepNumber }: StepDetailProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState(step?.data || {});

  const updateStepMutation = useMutation({
    mutationFn: async (data: any) => {
      await apiRequest("PUT", `/api/projects/${project.id}/steps/${stepNumber}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      toast({
        title: "Étape mise à jour",
        description: "Vos données ont été sauvegardées avec succès.",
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
        description: "Impossible de sauvegarder les données.",
        variant: "destructive",
      });
    },
  });

  const handleSave = () => {
    updateStepMutation.mutate({
      data: formData,
      status: step?.status || "active",
    });
  };

  const calculateProgress = (stepNumber: number, data: any) => {
    let totalFields = 0;
    let filledFields = 0;
    
    switch (stepNumber) {
      case 1:
        // Borrowing capacity: 6 fields + 3 document types
        totalFields = 9;
        if (data.monthlyIncome) filledFields++;
        if (data.otherIncome) filledFields++;
        if (data.monthlyExpenses) filledFields++;
        if (data.currentLoans) filledFields++;
        if (data.personalContribution) filledFields++;
        if (data.loanDuration) filledFields++;
        // TODO: Add document count when available
        break;
      case 2:
        // Project definition: 5 fields
        totalFields = 5;
        if (data.propertyType) filledFields++;
        if (data.propertyPrice) filledFields++;
        if (data.location) filledFields++;
        if (data.surface) filledFields++;
        if (data.description) filledFields++;
        break;
      case 3:
        // Bank preapproval: variable based on banks
        totalFields = 1; // At least one bank
        if (data.banks && data.banks.length > 0) filledFields = 1;
        break;
      default:
        totalFields = 1;
        filledFields = 0;
    }
    
    return totalFields > 0 ? Math.round((filledFields / totalFields) * 100) : 0;
  };

  const handleComplete = () => {
    updateStepMutation.mutate({
      data: formData,
      status: "completed",
      completedAt: new Date().toISOString(),
    });
  };

  const renderStepContent = () => {
    switch (stepNumber) {
      case 1:
        return (
          <BorrowingCapacityForm
            data={formData}
            onChange={setFormData}
            projectId={project.id}
          />
        );
      case 2:
        return (
          <ProjectDefinitionForm
            data={formData}
            onChange={setFormData}
          />
        );
      case 3:
        return (
          <BankPreapprovalForm
            projectId={project.id}
            data={formData}
            onChange={setFormData}
          />
        );
      default:
        return (
          <div className="text-center py-12">
            <i className={`${stepDefinition.icon} text-4xl text-copper mb-4`}></i>
            <h3 className="text-xl font-semibold text-white mb-2">
              Étape en cours de développement
            </h3>
            <p className="text-gray-300">
              Cette étape sera bientôt disponible. Revenez plus tard !
            </p>
          </div>
        );
    }
  };

  return (
    <div>
      {/* Breadcrumb */}
      <nav className="flex mb-6" aria-label="Breadcrumb">
        <ol className="flex items-center space-x-2 text-sm">
          <li>
            <a href="/" className="text-copper hover:text-light-copper">Dashboard</a>
          </li>
          <li className="text-gray-400">/</li>
          <li className="text-gray-300">Étape {stepNumber}</li>
        </ol>
      </nav>

      {/* Step Header */}
      <Card className="bg-dark-grey border-medium-grey mb-8">
        <CardContent className="p-8">
          <div className="flex items-center space-x-4 mb-6">
            <div className="w-12 h-12 bg-copper rounded-full flex items-center justify-center">
              <i className={`${stepDefinition.icon} text-white text-lg`}></i>
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">
                Étape {stepNumber}: {stepDefinition.title}
              </h1>
              <p className="text-gray-300">{stepDefinition.description}</p>
            </div>
          </div>

          {/* Progress Indicator */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-300">Progression de l'étape</span>
              <span className="text-sm font-medium text-copper">
                {step?.status === "completed" ? "100%" : `${calculateProgress(stepNumber, formData)}%`}
              </span>
            </div>
            <Progress 
              value={step?.status === "completed" ? 100 : calculateProgress(stepNumber, formData)} 
              className="h-2" 
            />
          </div>

          {step?.status === "completed" && (
            <div className="bg-success/10 border border-success/30 rounded-lg p-4 mb-6">
              <div className="flex items-center space-x-2">
                <i className="fas fa-check-circle text-success"></i>
                <span className="text-success font-medium">Étape complétée</span>
              </div>
              <p className="text-sm text-gray-300 mt-1">
                Cette étape a été validée le {step.completedAt ? new Date(step.completedAt).toLocaleDateString('fr-FR') : 'date inconnue'}.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Step Content */}
      <Card className="bg-dark-grey border-medium-grey mb-8">
        <CardContent className="p-8">
          {renderStepContent()}
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4">
        <Button
          onClick={handleComplete}
          disabled={updateStepMutation.isPending || step?.status === "completed" || step?.status === "locked"}
          className="flex-1 bg-copper hover:bg-light-copper text-white disabled:opacity-50"
        >
          <i className="fas fa-check-circle mr-2"></i>
          {step?.status === "completed" ? "Étape complétée" : 
           step?.status === "locked" ? "Étape verrouillée" : "Valider l'étape"}
        </Button>
        <Button
          onClick={handleSave}
          disabled={updateStepMutation.isPending}
          variant="outline"
          className="border-copper text-copper hover:bg-copper hover:text-white"
        >
          <i className="fas fa-save mr-2"></i>
          Sauvegarder le brouillon
        </Button>
        <Button
          onClick={() => window.location.href = "/"}
          variant="outline"
          className="border-gray-600 text-gray-300 hover:bg-gray-600 hover:text-white"
        >
          <i className="fas fa-arrow-left mr-2"></i>
          Retour au dashboard
        </Button>
      </div>
    </div>
  );
}
