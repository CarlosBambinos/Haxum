import { useParams } from "wouter";
import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/header";
import Footer from "@/components/footer";
import StepDetail from "@/components/pipeline/step-detail";
import { STEP_DEFINITIONS } from "@shared/schema";

export default function StepPage() {
  const { stepId } = useParams();
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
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
  }, [isAuthenticated, isLoading, toast]);

  const { data: projects = [] } = useQuery({
    queryKey: ["/api/projects"],
    retry: false,
  });

  const currentProject = projects[0];
  const stepNumber = parseInt(stepId || "1");
  const stepDefinition = STEP_DEFINITIONS.find(s => s.id === stepNumber);

  const { data: step } = useQuery({
    queryKey: ["/api/projects", currentProject?.id, "steps", stepNumber],
    enabled: !!currentProject?.id,
    retry: false,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-primary-black flex items-center justify-center">
        <div className="text-copper">Chargement...</div>
      </div>
    );
  }

  if (!currentProject || !stepDefinition) {
    return (
      <div className="min-h-screen bg-primary-black text-white">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-white mb-6">Étape non trouvée</h1>
            <p className="text-gray-300 mb-8">L'étape demandée n'existe pas ou vous n'avez pas accès à ce projet.</p>
            <a href="/" className="text-copper hover:text-light-copper">
              Retour au dashboard
            </a>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-primary-black text-white">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <StepDetail
          project={currentProject}
          step={step}
          stepDefinition={stepDefinition}
          stepNumber={stepNumber}
        />
      </div>

      <Footer />
    </div>
  );
}
