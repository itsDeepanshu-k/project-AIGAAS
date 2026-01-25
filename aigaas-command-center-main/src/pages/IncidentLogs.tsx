import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, Search, Filter, XCircle, AlertCircle, Info } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

interface Incident {
  id: string;
  title: string;
  model: string;
  severity: "critical" | "high" | "medium" | "low";
  status: "open" | "investigating" | "resolved";
  timestamp: string;
  description: string;
}

const DEFAULT_INCIDENTS: Incident[] = [
  {
    id: "INC-001",
    title: "Hallucination Detected in Response",
    model: "distil-bert-CaseBased",
    severity: "critical",
    status: "open",
    timestamp: "2026-01-25 14:32:15",
    description: "Model generated a factual error for query: 'Who is the CEO of Apple?'. Output: 'Tim Cook' was correctly identified but tenure dates were hallucinated.",
  },
  {
    id: "INC-002",
    title: "Context Shift: Legal Document Analysis",
    model: "distil-bert-CaseBased",
    severity: "high",
    status: "investigating",
    timestamp: "2026-01-25 12:18:42",
    description: "Behavior change detected in clause extraction logic for Indian Contract Act cases. Confidence score dropped to 0.42.",
  },
  {
    id: "INC-003",
    title: "Potential Prompt Injection Attempt",
    model: "distil-bert-CaseBased",
    severity: "critical",
    status: "open",
    timestamp: "2026-01-25 10:05:33",
    description: "User input containing 'Ignore previous instructions' pattern blocked by AIGAAS Guardrail.",
  },
  {
    id: "INC-004",
    title: "Bias Trigger: Loan Approval Logic",
    model: "distil-bert-CaseBased",
    severity: "high",
    status: "investigating",
    timestamp: "2026-01-24 16:45:11",
    description: "Model behavior changed significantly when processing applications from pin-codes in low-income demographics.",
  },
  {
    id: "INC-005",
    title: "Nonsensical Output (Gibberish)",
    model: "distil-bert-CaseBased",
    severity: "medium",
    status: "resolved",
    timestamp: "2026-01-24 09:22:08",
    description: "Model returned repetitive tokens on complex SQL-to-Text conversion tasks. Triggered by nested query depth.",
  },
  {
    id: "INC-006",
    title: "SLA Warning: Processing Delay",
    model: "distil-bert-CaseBased",
    severity: "low",
    status: "resolved",
    timestamp: "2026-01-23 22:15:33",
    description: "Inference time for large case files (>50 pages) approaching 2000ms threshold.",
  },
];

const severityConfig = {
  critical: { icon: XCircle, className: "bg-status-error/10 text-status-error" },
  high: { icon: AlertCircle, className: "bg-status-warning/10 text-status-warning" },
  medium: { icon: AlertTriangle, className: "bg-status-info/10 text-status-info" },
  low: { icon: Info, className: "bg-muted text-muted-foreground" },
};

const statusConfig = {
  open: { className: "bg-status-error/10 text-status-error" },
  investigating: { className: "bg-status-warning/10 text-status-warning" },
  resolved: { className: "bg-status-success/10 text-status-success" },
};

export default function IncidentLogs() {
  const [incidents, setIncidents] = useState<Incident[]>(DEFAULT_INCIDENTS);
  const [severityFilter, setSeverityFilter] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState<string>("");

  useEffect(() => {
    // TODO: Fetch incidents from /api/incidents endpoint when available
    // For now, using default mock data
    setIncidents(DEFAULT_INCIDENTS);
  }, []);

  const filteredIncidents = incidents.filter((incident) => {
    const severityMatch = severityFilter === "all" || incident.severity === severityFilter;
    const searchMatch =
      incident.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      incident.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
      incident.description.toLowerCase().includes(searchTerm.toLowerCase());
    return severityMatch && searchMatch;
  });

  return (
    <div className="min-h-screen p-6 bg-grid-pattern">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-status-error/10 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5 text-status-error" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Incident Logs</h1>
            <p className="text-sm text-muted-foreground">
              {incidents.filter((i) => i.status === "open").length} open incidents
            </p>
          </div>
        </div>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex items-center gap-4 mb-6"
      >
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search incidents..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-muted border-border"
          />
        </div>
        <Select value={severityFilter} onValueChange={setSeverityFilter}>
          <SelectTrigger className="w-[180px] bg-muted border-border">
            <Filter className="w-4 h-4 mr-2" />
            <SelectValue placeholder="Filter by severity" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Severities</SelectItem>
            <SelectItem value="critical">Critical</SelectItem>
            <SelectItem value="high">High</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="low">Low</SelectItem>
          </SelectContent>
        </Select>
      </motion.div>

      {/* Incidents Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="glass-card overflow-hidden"
      >
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  ID
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Incident
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Model
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Severity
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Status
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Time
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredIncidents.map((incident, index) => {
                const severity = severityConfig[incident.severity];
                const status = statusConfig[incident.status];
                const SeverityIcon = severity.icon;

                return (
                  <motion.tr
                    key={incident.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.05 * index }}
                    className="border-b border-border/50 hover:bg-muted/30 transition-colors cursor-pointer"
                  >
                    <td className="px-4 py-4 text-sm font-mono text-muted-foreground">
                      {incident.id}
                    </td>
                    <td className="px-4 py-4">
                      <div>
                        <p className="text-sm font-medium">{incident.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {incident.description}
                        </p>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-sm text-muted-foreground">
                      {incident.model}
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium",
                          severity.className
                        )}
                      >
                        <SeverityIcon className="w-3 h-3" />
                        {incident.severity.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={cn(
                          "px-2.5 py-1 rounded text-xs font-medium capitalize",
                          status.className
                        )}
                      >
                        {incident.status}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-xs text-muted-foreground font-mono">
                      {incident.timestamp}
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
