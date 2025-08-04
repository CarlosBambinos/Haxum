import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

interface PipelineCardProps {
  step: {
    id: number;
    title: string;
    description: string;
    icon: string;
  };
  status: "locked" | "active" | "completed";
  data?: any;
  projectId: string;
}

export default function PipelineCard({ step, status, data, projectId }: PipelineCardProps) {
  const getStatusStyles = () => {
    switch (status) {
      case "completed":
        return {
          cardClass: "bg-dark-grey border-success/30 hover:shadow-success/10 cursor-pointer",
          iconClass: "w-8 h-8 bg-success rounded-full flex items-center justify-center",
          iconContent: "fas fa-check text-white text-sm",
          statusClass: "text-xs font-semibold text-success uppercase tracking-wide",
          statusText: "Complétée",
        };
      case "active":
        return {
          cardClass: "bg-dark-grey border-2 border-copper hover:shadow-copper/20 cursor-pointer animate-pulse-copper",
          iconClass: "w-8 h-8 bg-copper rounded-full flex items-center justify-center animate-pulse-copper",
          iconContent: "fas fa-play text-white text-sm",
          statusClass: "text-xs font-semibold text-copper uppercase tracking-wide",
          statusText: "En cours",
        };
      default:
        return {
          cardClass: "bg-medium-grey/50 border border-gray-600 opacity-80 cursor-pointer hover:opacity-100 transition-opacity",
          iconClass: "w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center",
          iconContent: "fas fa-lock text-gray-400 text-sm",
          statusClass: "text-xs font-semibold text-gray-400 uppercase tracking-wide",
          statusText: "Verrouillée",
        };
    }
  };

  const styles = getStatusStyles();

  const handleClick = () => {
    // Allow clicking on any step to pre-fill data
    window.location.href = `/step/${step.id}`;
  };

  return (
    <Card 
      className={`${styles.cardClass} transition-all duration-300 hover:shadow-lg animate-fade-in`}
      onClick={handleClick}
    >
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className={styles.iconClass}>
              <i className={styles.iconContent}></i>
            </div>
            <span className={styles.statusClass}>{styles.statusText}</span>
          </div>
          <span className="text-xs text-gray-400">Étape {step.id}</span>
        </div>
        
        <h3 className={`text-lg font-semibold mb-2 ${status === "locked" ? "text-gray-400" : "text-white"}`}>
          {step.title}
        </h3>
        
        <p className={`text-sm mb-4 ${status === "locked" ? "text-gray-500" : "text-gray-300"}`}>
          {step.description}
        </p>

        {/* Step-specific content */}
        {status === "completed" && data && renderCompletedData(step.id, data)}
        {status === "active" && renderActiveProgress(step.id)}
        {status === "locked" && (
          <div className="text-xs text-gray-500">
            Cliquez pour pré-remplir les données
            <br />
            <span className="text-gray-400">Débloquée après validation de l'étape {step.id - 1}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function renderCompletedData(stepId: number, data: any) {
  switch (stepId) {
    case 1:
      return (
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-400">Capacité calculée:</span>
            <span className="font-mono text-success">{data?.capacity || "320 000€"}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-400">Mensualité max:</span>
            <span className="font-mono text-success">{data?.monthlyPayment || "1 580€"}</span>
          </div>
        </div>
      );
    case 2:
      return (
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-400">Type:</span>
            <span className="text-success">{data?.type || "Investissement Locatif"}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-400">Localisation:</span>
            <span className="text-success">{data?.location || "Lyon 6ème"}</span>
          </div>
        </div>
      );
    default:
      return null;
  }
}

function renderActiveProgress(stepId: number) {
  switch (stepId) {
    case 3:
      return (
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-400">Progression:</span>
            <span className="text-copper">1/2 banques</span>
          </div>
          <Progress value={50} className="h-1.5" />
        </div>
      );
    default:
      return null;
  }
}
