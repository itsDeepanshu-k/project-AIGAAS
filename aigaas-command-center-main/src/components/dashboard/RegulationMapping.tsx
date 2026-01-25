import { motion } from "framer-motion";
import { Shield, CheckCircle, AlertTriangle, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

interface Regulation {
  id: string;
  name: string;
  description: string;
  status: "pass" | "warning" | "in-progress";
  lastAudit: string;
}

interface RegulationMappingProps {
  riskScore: number;
}

const getRegulationStatus = (riskScore: number): Regulation[] => {
  const baseRegulations: Omit<Regulation, "status">[] = [
    {
      id: "eu-ai-act",
      name: "EU AI Act",
      description: "European Union AI Regulation",
      lastAudit: "2 days ago",
    },
    {
      id: "iso-23894",
      name: "ISO 23894",
      description: "AI Risk Management",
      lastAudit: "5 days ago",
    },
    {
      id: "nist",
      name: "NIST AI RMF",
      description: "AI Risk Management Framework",
      lastAudit: "1 week ago",
    },
    {
      id: "soc2",
      name: "SOC 2 Type II",
      description: "Security & Compliance",
      lastAudit: "3 days ago",
    },
  ];

  return baseRegulations.map((reg, index) => {
    let status: "pass" | "warning" | "in-progress";
    if (riskScore >= 80) {
      status = "pass";
    } else if (riskScore >= 50) {
      status = index < 2 ? "pass" : "warning";
    } else {
      status = index === 0 ? "warning" : index === 1 ? "in-progress" : "warning";
    }
    return { ...reg, status };
  });
};

const statusConfig = {
  pass: {
    icon: CheckCircle,
    label: "PASS",
    className: "bg-status-success/10 text-status-success",
  },
  warning: {
    icon: AlertTriangle,
    label: "WARNING",
    className: "bg-status-warning/10 text-status-warning",
  },
  "in-progress": {
    icon: Clock,
    label: "IN PROGRESS",
    className: "bg-status-info/10 text-status-info",
  },
};

export function RegulationMapping({ riskScore }: RegulationMappingProps) {
  const regulations = getRegulationStatus(riskScore);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
      className="glass-card p-5 h-full"
    >
      <div className="flex items-center gap-2 mb-4">
        <Shield className="w-4 h-4 text-primary" />
        <h3 className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
          Regulation Mapping
        </h3>
      </div>

      <div className="space-y-3">
        {regulations.map((regulation, index) => {
          const config = statusConfig[regulation.status];
          const StatusIcon = config.icon;

          return (
            <motion.div
              key={regulation.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + index * 0.1 }}
              className="group flex items-center justify-between p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors duration-200 cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Shield className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium">{regulation.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {regulation.description}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-[10px] text-muted-foreground hidden sm:block">
                  {regulation.lastAudit}
                </span>
                <div
                  className={cn(
                    "flex items-center gap-1.5 px-2.5 py-1 rounded text-[10px] font-medium",
                    config.className
                  )}
                >
                  <StatusIcon className="w-3 h-3" />
                  <span>{config.label}</span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
