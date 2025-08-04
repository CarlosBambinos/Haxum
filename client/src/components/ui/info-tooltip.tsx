import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface InfoTooltipProps {
  content: string;
  className?: string;
}

export default function InfoTooltip({ content, className = "" }: InfoTooltipProps) {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            className={`inline-flex items-center justify-center w-4 h-4 ml-1 text-gray-400 hover:text-copper transition-colors ${className}`}
          >
            <i className="fas fa-info-circle text-xs"></i>
          </button>
        </TooltipTrigger>
        <TooltipContent 
          side="top"
          className="max-w-xs bg-dark-grey border border-gray-600 text-white text-sm p-3"
        >
          <p>{content}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}