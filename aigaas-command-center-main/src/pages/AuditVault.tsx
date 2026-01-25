import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Shield, FileText, Clock, CheckCircle, Download } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AuditLog {
  id: string;
  action: string;
  model: string;
  user: string;
  timestamp: string;
  status: "passed" | "warning" | "failed";
  details: string;
}





const DEFAULT_AUDIT_LOGS: AuditLog[] = [
  {
    id: "1",
    action: "Model Compliance Check",
    model: "GPT-Classifier-v3",
    user: "System",
    timestamp: "2026-01-15 14:32:15",
    status: "passed",
    details: "All compliance checks passed for EU AI Act requirements",
  },
  {
    id: "2",
    action: "Risk Assessment Update",
    model: "Vision-Analyzer",
    user: "admin@company.com",
    timestamp: "2026-01-15 12:18:42",
    status: "warning",
    details: "Latency threshold exceeded, manual review required",
  },
  {
    id: "3",
    action: "Policy Change",
    model: "All Models",
    user: "compliance@company.com",
    timestamp: "2026-01-15 10:05:33",
    status: "passed",
    details: "Updated data retention policy to 90 days",
  },
  {
    id: "4",
    action: "Fairness Audit",
    model: "Hiring-Scorer",
    user: "System",
    timestamp: "2026-01-14 16:45:11",
    status: "passed",
    details: "Demographic parity and equalized odds metrics within acceptable range",
  },
  {
    id: "5",
    action: "Model Retraining",
    model: "Fraud-Detector-v2",
    user: "ml-ops@company.com",
    timestamp: "2026-01-14 09:22:08",
    status: "passed",
    details: "Model retrained with updated dataset, performance metrics improved",
  },
];




const statusConfig = {
  passed: { icon: CheckCircle, className: "text-status-success bg-status-success/10" },
  warning: { icon: Clock, className: "text-status-warning bg-status-warning/10" },
  failed: { icon: FileText, className: "text-status-error bg-status-error/10" },
};

export default function AuditVault() {
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(DEFAULT_AUDIT_LOGS);

  useEffect(() => {
    // TODO: Fetch audit logs from /api/audit endpoint when available
    // For now, using default mock data
    setAuditLogs(DEFAULT_AUDIT_LOGS);
  }, []);

  const handleExportLogs = () => {
    // Export audit logs as JSON or CSV
    const dataStr = JSON.stringify(auditLogs, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `audit-logs-${new Date().toISOString()}.json`);
    document.body.appendChild(link);
    link.click();
    link.parentElement?.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen p-6 bg-grid-pattern">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Shield className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">Audit Vault</h1>
              <p className="text-sm text-muted-foreground">
                Complete audit trail and compliance history
              </p>
            </div>
          </div>
          <Button variant="outline" size="sm" className="gap-2" onClick={handleExportLogs}>
            <Download className="w-4 h-4" />
            Export Logs
          </Button>
        </div>
      </motion.div>

      <div className="space-y-3">
        {auditLogs.map((log, index) => {
          const status = statusConfig[log.status as keyof typeof statusConfig];
          const StatusIcon = status.icon;

          return (
            <motion.div
              key={log.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className="glass-card p-5 hover:border-primary/20 transition-colors duration-200"
            >
              <div className="flex items-start gap-4">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${status.className}`}>
                  <StatusIcon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="font-medium text-sm">{log.action}</h3>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {log.model} • {log.user}
                      </p>
                    </div>
                    <span className="text-xs text-muted-foreground font-mono whitespace-nowrap">
                      {log.timestamp}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-2 flex items-center gap-2">
                    <FileText className="w-3.5 h-3.5 flex-shrink-0" />
                    {log.details}
                  </p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
