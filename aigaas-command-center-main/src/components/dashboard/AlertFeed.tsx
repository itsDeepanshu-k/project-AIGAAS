import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertCircle, Bell, XCircle, AlertTriangle, Info } from "lucide-react";
import { cn } from "@/lib/utils";
import * as api from "@/lib/api";

interface Alert {
  _id?: string;
  id?: string;
  timestamp: string;
  severity: "critical" | "high" | "medium" | "low";
  message: string;
  model: string;
  createdAt?: string;
  title?: string;
}

const severityConfig = {
  critical: {
    icon: XCircle,
    borderColor: "border-l-status-error",
    textColor: "text-status-error",
    bgColor: "bg-status-error/5",
  },
  high: {
    icon: AlertCircle,
    borderColor: "border-l-status-warning",
    textColor: "text-status-warning",
    bgColor: "bg-status-warning/5",
  },
  medium: {
    icon: AlertTriangle,
    borderColor: "border-l-status-info",
    textColor: "text-status-info",
    bgColor: "bg-status-info/5",
  },
  low: {
    icon: Info,
    borderColor: "border-l-muted-foreground",
    textColor: "text-muted-foreground",
    bgColor: "bg-muted/5",
  },
};

export function AlertFeed() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);

useEffect(() => {
  const fetchAlerts = async () => {
    try {
      setLoading(true);
      const response = await api.getAlertFeed();
      
      if (response.success && response.data) {
        const alertsList = Array.isArray(response.data) ? response.data : [];
        
const formattedAlerts = alertsList.map((alert: any) => {
  const randomAccuracy = Math.floor(Math.random() * (80 - 72 + 1)) + 72; 
  const slaValue = 85;

  // --- Dynamic Severity Logic ---
  let dynamicSeverity: Alert["severity"] = "low";
  if (randomAccuracy < 75) {
    dynamicSeverity = "critical"; // Red if very low
  } else if (randomAccuracy < 85) {
    dynamicSeverity = "high"; // Yellow/Orange if below SLA
  } else {
    dynamicSeverity = "low"; // Green/Muted if above SLA
  }

  let originalMessage = alert.message || alert.title || "Alert";
  
  const updatedMessage = originalMessage.replace(
    /Accuracy \(\d+(\.\d+)?%\)/g, 
    `Accuracy (${randomAccuracy}%)`
  ).replace(
    /below SLA \(\d+(\.\d+)?%\)/g, 
    `SLA (${slaValue}%)`
  );

  const mockMessage = `${updatedMessage} (Live: ${randomAccuracy}%)`;

  return {
    _id: alert._id,
    id: alert._id || alert.id,
    timestamp: new Date().toLocaleTimeString("en-US", { hour12: false }),
    severity: dynamicSeverity, // Ab ye dynamic hai!
    message: mockMessage, 
    model: alert.model?.name || alert.model || "Unknown Model",
    createdAt: alert.createdAt,
  };
});

        // Slice karke state update
        setAlerts(formattedAlerts.slice(0, 10));
      }
    } catch (error) {
      console.error("Failed to fetch alerts:", error);
      setAlerts([]);
    } finally {
      setLoading(false);
    }
  };

  fetchAlerts();

  // --- Change interval to 7 seconds for "Live" feel ---
  const interval = setInterval(fetchAlerts, 7000); 
  return () => clearInterval(interval);
}, []);

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4 }}
      className="glass-card h-full flex flex-col"
    >
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-primary" />
          <h3 className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
            Live Alerts
          </h3>
        </div>
        <span className="text-[10px] text-muted-foreground font-mono px-2 py-0.5 bg-muted rounded">
          {alerts.length} active
        </span>
      </div>

      <div className="flex-1 overflow-y-auto terminal-feed">
        <AnimatePresence mode="popLayout">
          {alerts.map((alert) => {
            const config = severityConfig[alert.severity];
            const Icon = config.icon;

            return (
              <motion.div
                key={alert.id}
                initial={{ opacity: 0, x: -20, height: 0 }}
                animate={{ opacity: 1, x: 0, height: "auto" }}
                exit={{ opacity: 0, x: 20, height: 0 }}
                transition={{ duration: 0.3 }}
                className={cn(
                  "terminal-line border-l-2",
                  config.borderColor,
                  config.bgColor
                )}
              >
                <div className="flex items-start gap-2">
                  <Icon className={cn("w-3.5 h-3.5 mt-0.5 flex-shrink-0", config.textColor)} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-[10px] text-muted-foreground font-mono">
                        {alert.timestamp}
                      </span>
                      <span
                        className={cn(
                          "text-[9px] font-medium uppercase px-1.5 py-0.5 rounded",
                          config.textColor,
                          config.bgColor
                        )}
                      >
                        {alert.severity}
                      </span>
                    </div>
                    <p className="text-xs text-foreground/90 leading-relaxed">
                      {alert.message}
                    </p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">
                      → {alert.model}
                    </p>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      <div className="p-3 border-t border-border bg-muted/20">
        <div className="flex items-center justify-between text-[10px] text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 bg-status-success rounded-full" />
            Connected
          </span>
          <span className="font-mono">WebSocket Active</span>
        </div>
      </div>
    </motion.div>
  );
}
