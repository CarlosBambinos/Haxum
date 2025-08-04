import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import Header from "@/components/header";
import Footer from "@/components/footer";
import PipelineCard from "@/components/pipeline/pipeline-card";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { STEP_DEFINITIONS } from "@shared/schema";
import type { Project, ProjectStep } from "@shared/schema";

export default function Dashboard() {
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

  const { data: projects = [], isLoading: projectsLoading } = useQuery({
    queryKey: ["/api/projects"],
    retry: false,
  });

  const currentProject = projects[0] as Project | undefined;

  const { data: steps = [], isLoading: stepsLoading } = useQuery({
    queryKey: ["/api/projects", currentProject?.id, "steps"],
    enabled: !!currentProject?.id,
    retry: false,
  });

  if (isLoading || projectsLoading) {
    return (
      <div className="min-h-screen bg-primary-black flex items-center justify-center">
        <div className="text-copper">Chargement...</div>
      </div>
    );
  }

  if (!currentProject) {
    return (
      <div className="min-h-screen bg-primary-black text-white">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-white mb-6">Commencez votre premier projet</h1>
            <p className="text-gray-300 mb-8">Créez un nouveau projet d'investissement immobilier.</p>
            <CreateProjectForm />
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const completedSteps = steps.filter((s: ProjectStep) => s.status === "completed").length;
  const currentStepNumber = currentProject.currentStep;
  const activeStep = steps.find((s: ProjectStep) => s.status === "active");

  return (
    <div className="min-h-screen bg-primary-black text-white">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Dashboard Header */}
        <div className="mb-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">Projet d'Investissement</h1>
              <p className="text-gray-300">{currentProject.description || currentProject.name}</p>
            </div>
            
            {/* Global Progress Bar */}
            <div className="lg:min-w-[300px]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-300">Progression Globale</span>
                <span className="text-sm font-medium text-copper">{currentProject.progress}%</span>
              </div>
              <Progress value={currentProject.progress} className="h-2" />
              <p className="text-xs text-gray-400 mt-2">
                {completedSteps} étapes sur 11 complétées
              </p>
            </div>
          </div>
        </div>

        {/* Pipeline Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
          {STEP_DEFINITIONS.map((stepDef) => {
            const step = steps.find((s: ProjectStep) => s.stepNumber === stepDef.id);
            return (
              <PipelineCard
                key={stepDef.id}
                step={stepDef}
                status={step?.status || "locked"}
                data={step?.data}
                projectId={currentProject.id}
              />
            );
          })}
        </div>

        {/* Current Step Detail */}
        {activeStep && (
          <Card className="bg-dark-grey border-medium-grey mb-8">
            <CardContent className="p-8">
              <div className="flex items-center space-x-4 mb-6">
                <div className="w-12 h-12 bg-copper rounded-full flex items-center justify-center">
                  <i className={`${STEP_DEFINITIONS[activeStep.stepNumber - 1]?.icon} text-white text-lg`}></i>
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-white">
                    Étape {activeStep.stepNumber}: {STEP_DEFINITIONS[activeStep.stepNumber - 1]?.title}
                  </h2>
                  <p className="text-gray-300">
                    {STEP_DEFINITIONS[activeStep.stepNumber - 1]?.description}
                  </p>
                </div>
              </div>
              
              <Button 
                onClick={() => window.location.href = `/step/${activeStep.stepNumber}`}
                className="bg-copper hover:bg-light-copper text-white"
              >
                Continuer l'étape
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Quick Stats */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="bg-dark-grey border-medium-grey">
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                <i className="fas fa-chart-line text-copper mr-2"></i>
                Statistiques du Projet
              </h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Étapes restantes:</span>
                  <span className="font-mono text-copper">{11 - completedSteps}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Étape actuelle:</span>
                  <span className="font-mono text-white">{currentStepNumber}/11</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Progression:</span>
                  <span className="font-mono text-success">{currentProject.progress}%</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-dark-grey border-medium-grey">
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                <i className="fas fa-link text-copper mr-2"></i>
                Liens Utiles
              </h3>
              <div className="space-y-3">
                <a href="#" className="flex items-center space-x-3 p-3 bg-medium-grey rounded-lg hover:bg-gray-600 transition-colors">
                  <i className="fas fa-calculator text-copper"></i>
                  <span className="text-sm text-white">Simulateur de prêt</span>
                </a>
                <a href="#" className="flex items-center space-x-3 p-3 bg-medium-grey rounded-lg hover:bg-gray-600 transition-colors">
                  <i className="fas fa-question-circle text-copper"></i>
                  <span className="text-sm text-white">Guide des démarches</span>
                </a>
                <a href="#" className="flex items-center space-x-3 p-3 bg-medium-grey rounded-lg hover:bg-gray-600 transition-colors">
                  <i className="fas fa-headset text-copper"></i>
                  <span className="text-sm text-white">Contacter le support</span>
                </a>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-dark-grey border-medium-grey">
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                <i className="fas fa-tasks text-copper mr-2"></i>
                Actions Rapides
              </h3>
              <div className="space-y-3">
                <Button 
                  variant="outline" 
                  className="w-full justify-start border-copper text-copper hover:bg-copper hover:text-white"
                >
                  <i className="fas fa-file-alt mr-2"></i>
                  Voir documents
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start border-copper text-copper hover:bg-copper hover:text-white"
                >
                  <i className="fas fa-university mr-2"></i>
                  Gérer les banques
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start border-copper text-copper hover:bg-copper hover:text-white"
                >
                  <i className="fas fa-download mr-2"></i>
                  Exporter rapport
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Footer />
    </div>
  );
}

function CreateProjectForm() {
  const { toast } = useToast();
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    
    try {
      const response = await fetch("/api/projects", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.get("name"),
          description: formData.get("description"),
        }),
      });
      
      if (!response.ok) {
        if (response.status === 401) {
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
        throw new Error("Failed to create project");
      }
      
      toast({
        title: "Projet créé",
        description: "Votre projet a été créé avec succès.",
      });
      
      window.location.reload();
    } catch (error) {
      if (isUnauthorizedError(error as Error)) {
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
        description: "Impossible de créer le projet.",
        variant: "destructive",
      });
    }
  };
  
  return (
    <Card className="bg-dark-grey border-medium-grey max-w-md mx-auto">
      <CardContent className="p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Nom du projet
            </label>
            <input
              name="name"
              type="text"
              required
              className="w-full px-3 py-2 bg-medium-grey border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-copper focus:outline-none"
              placeholder="Mon projet d'investissement"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Description
            </label>
            <textarea
              name="description"
              rows={3}
              className="w-full px-3 py-2 bg-medium-grey border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-copper focus:outline-none"
              placeholder="Appartement 3 pièces - Lyon 6ème"
            />
          </div>
          <Button type="submit" className="w-full bg-copper hover:bg-light-copper text-white">
            Créer le projet
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
