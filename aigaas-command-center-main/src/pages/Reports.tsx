import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FileText, Download, Calendar, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import * as api from "@/lib/api";

interface Report {
  _id?: string;
  id?: string;
  title: string;
  type: string;
  date: string;
  status: string;
  regulation: string;
  modelId?: string;
}

const DEFAULT_REPORTS: Report[] = [
  {
    id: "RPT-001",
    title: "Q4 2026 Compliance Report",
    type: "Quarterly",
    date: "2026-01-15",
    status: "ready",
    regulation: "EU AI Act",
  },
  {
    id: "RPT-002",
    title: "Model Risk Assessment - December",
    type: "Monthly",
    date: "2026-01-10",
    status: "ready",
    regulation: "NIST AI RMF",
  },
  {
    id: "RPT-003",
    title: "ISO 23894 Audit Summary",
    type: "Audit",
    date: "2026-01-05",
    status: "ready",
    regulation: "ISO 23894",
  },
  {
    id: "RPT-004",
    title: "SOC 2 Compliance Certificate",
    type: "Certification",
    date: "2026-01-01",
    status: "ready",
    regulation: "SOC 2",
  },
  {
    id: "RPT-005",
    title: "Fairness & Bias Assessment",
    type: "Assessment",
    date: "2023-12-28",
    status: "ready",
    regulation: "EU AI Act",
  },
  {
    id: "RPT-006",
    title: "Annual Governance Summary",
    type: "Annual",
    date: "2023-12-31",
    status: "ready",
    regulation: "Multiple",
  },
];

export default function Reports() {
  const { toast } = useToast();
  const [reports, setReports] = useState<Report[]>(DEFAULT_REPORTS);
  const [loading, setLoading] = useState(false);
  const [downloadingReportId, setDownloadingReportId] = useState<string | null>(null);

  // For demo purposes, we'll use mock reports
  // In a real scenario, you would fetch reports from the backend
  useEffect(() => {
    // Reports could be fetched from an API endpoint if available
    // For now, using default reports
    setReports(DEFAULT_REPORTS);
  }, []);

  const handleDownload = async (reportId: string, title: string) => {
    try {
      setDownloadingReportId(reportId);
      toast({
        title: "Download Started",
        description: `Downloading ${title}...`,
      });

      // Call the backend API to download the report
      await api.downloadReport(reportId);

      toast({
        title: "Download Complete",
        description: `${title} has been downloaded.`,
      });
    } catch (error) {
      console.error("Download failed:", error);
      toast({
        title: "Download Failed",
        description: "Failed to download the report. Please try again.",
        variant: "destructive",
      });
    } finally {
      setDownloadingReportId(null);
    }
  };

  return (
    <div className="min-h-screen p-6 bg-grid-pattern">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <FileText className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Reports</h1>
            <p className="text-sm text-muted-foreground">
              Generated compliance and governance reports
            </p>
          </div>
        </div>
      </motion.div>

      {/* Reports Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {reports.map((report, index) => (
          <motion.div
            key={report.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="glass-card p-5 hover:border-primary/20 transition-colors duration-200"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <FileText className="w-5 h-5 text-primary" />
              </div>
              <span className="flex items-center gap-1 text-xs text-status-success">
                <CheckCircle className="w-3 h-3" />
                Ready
              </span>
            </div>

            <h3 className="font-medium text-sm mb-1">{report.title}</h3>
            <p className="text-xs text-muted-foreground mb-4">{report.regulation}</p>

            <div className="flex items-center gap-2 mb-4">
              <span className="text-xs font-medium px-2 py-1 rounded bg-muted text-muted-foreground">
                {report.type}
              </span>
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <Calendar className="w-3 h-3" />
                {report.date}
              </span>
            </div>

            <Button
              onClick={() => handleDownload(report.id || report._id || "unknown", report.title)}
              className="w-full"
              variant="outline"
              size="sm"
              disabled={downloadingReportId === report.id}
            >
              <Download className="w-4 h-4 mr-2" />
              {downloadingReportId === report.id ? "Downloading..." : "Download PDF"}
            </Button>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
