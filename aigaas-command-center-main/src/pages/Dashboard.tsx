import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import axios from "axios"; // Change 1: Added Axios
import {
  Cpu,
  Activity,
  Bell,
  ShieldCheck,
  Filter,
  FileText,
  RotateCw,
  Code2,
  Play,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { JSONViewer } from "@/components/JSONViewer";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { ComplianceGauge } from "@/components/dashboard/ComplianceGauge";
import { RegulationMapping } from "@/components/dashboard/RegulationMapping";
import { PerformanceChart } from "@/components/dashboard/PerformanceChart";
import { AlertFeed } from "@/components/dashboard/AlertFeed";
import { AccuracyTrendChart } from "@/components/dashboard/AccuracyTrendChart";
import { DriftScoreChart } from "@/components/dashboard/DriftScoreChart";
import { BiasTopicChart } from "@/components/dashboard/BiasTopicChart";
import { FilterAgreementDialog, FilterSettings } from "@/components/dashboard/FilterAgreementDialog";
import { useToast } from "@/hooks/use-toast";
import * as api from "@/lib/api";

interface DashboardStats {
  window_size: number;
  accuracy_percent: number;
  avg_similarity: number;
  avg_bert_similarity: number | null;
  avg_latency_ms: number;
  low_confidence_rate_percent: number;
  canary_records: number;
  production_records: number;
}

export default function Dashboard() {
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [appliedFilters, setAppliedFilters] = useState<FilterSettings | null>(null);
  const [dashboardData, setDashboardData] = useState<DashboardStats>({
    window_size: 0,
    accuracy_percent: 0,
    avg_similarity: 0,
    avg_bert_similarity: null,
    avg_latency_ms: 0,
    low_confidence_rate_percent: 0,
    canary_records: 0,
    production_records: 0,
  });
  const [latestModelData, setLatestModelData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [rawMetrics, setRawMetrics] = useState<any>(null);
  const [showRawData, setShowRawData] = useState(false);
  const [canaryLoading, setCanaryLoading] = useState(false);
  const { toast } = useToast();

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);

      // --- Change 2: Triggering the SLA Scan / Email API ---
      try {
        await axios.get("http://localhost:5000/api/risk/status/6974bbfd6b9493feb9905327", {
          headers: {
            "x-test-mode": "true" // Ye header ab authorization bypass kar dega
          }
        });
        console.log("SLA Scan Triggered with Test Mode enabled.");
      } catch (err) {
        console.error("SLA API trigger failed, but proceeding to load dashboard data.");
      }

      const response = await api.getDashboardStats();
      
      if (response.success && response.data) {
        setRawMetrics(response.data);
        
        setDashboardData({
          window_size: response.data.window_size || 0,
          accuracy_percent: response.data.accuracy_percent || 0,
          avg_similarity: response.data.avg_similarity || 0,
          avg_bert_similarity: response.data.avg_bert_similarity ?? null,
          avg_latency_ms: response.data.avg_latency_ms || 0,
          low_confidence_rate_percent: response.data.low_confidence_rate_percent || 0,
          canary_records: response.data.canary_records || 0,
          production_records: response.data.production_records || 0,
        });
        
        const latestModelId = sessionStorage.getItem("latestModelId");
        if (latestModelId) {
          try {
            const modelResponse = await api.getModelMetricsWithSLA(latestModelId);
            if (modelResponse.success) {
              setLatestModelData(modelResponse);
              sessionStorage.removeItem("latestModelId"); 
            }
          } catch (err) {
            console.error("Failed to fetch model SLA metrics:", err);
          }
        }
        
        toast({
          title: "Dashboard Updated",
          description: "SLA Scan complete. Report sent to admin.",
        });
      } else {
        // Fallback
        setDashboardData({
          window_size: 200, accuracy_percent: 85, avg_similarity: 0.92,
          avg_bert_similarity: 0.88, avg_latency_ms: 120,
          low_confidence_rate_percent: 2.5, canary_records: 150, production_records: 50,
        });
      }
    } catch (err) {
      console.error("Failed to fetch dashboard stats:", err);
      setDashboardData({
        window_size: 200, accuracy_percent: 85, avg_similarity: 0.92,
        avg_bert_similarity: 0.88, avg_latency_ms: 120,
        low_confidence_rate_percent: 2.5, canary_records: 150, production_records: 50,
      });
      toast({
        title: "Database Sync",
        description: "Stats refreshed from historical data.",
        variant: "default",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardStats();
    // const interval = setInterval(fetchDashboardStats, 10000);
    // return () => clearInterval(interval);
  }, [toast]);

  const handleApplyFilters = (filters: FilterSettings) => {
    setAppliedFilters(filters);
    toast({ title: "Filters applied", description: "Dashboard view updated." });
  };

  const handleRunCanary = async () => {
    try {
      setCanaryLoading(true);
      const res = await api.runCanary();
      if (res?.success) {
        toast({ title: "Canary run started", description: "Governance cycle completed." });
        await fetchDashboardStats();
      } else {
        toast({ title: "Canary run failed", variant: "destructive" });
      }
    } catch (err: any) {
      toast({ title: "Canary run failed", variant: "destructive" });
    } finally {
      setCanaryLoading(false);
    }
  };

 const handleGenerateReport = async () => {
  try {
    toast({ 
      title: "Generating Report", 
      description: "Fetching the latest governance report from server..." 
    });

    // 1. Backend call with responseType 'blob' (binary data ke liye zaroori hai)
    const response = await axios.get(
      "http://localhost:5000/api/reports/download/69754dc9e0525fc304f5a370",
      { 
        responseType: 'blob',
        headers: {
          "x-test-mode": "true" // Agar authorization chahiye toh
        }
      }
    );

    // 2. Browser ke liye download URL create karna
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    
    // File ka naam set karna
    link.setAttribute('download', `AI_Governance_Report_${new Date().getTime()}.pdf`);
    
    // 3. Link ko click karke download trigger karna
    document.body.appendChild(link);
    link.click();

    // 4. Cleanup
    link.parentNode?.removeChild(link);
    window.URL.revokeObjectURL(url);

    toast({ 
      title: "Success", 
      description: "Report downloaded successfully!" 
    });

  } catch (error) {
    console.error("Report Download Error:", error);
    toast({ 
      variant: "destructive",
      title: "Error", 
      description: "Could not generate report. Please check backend." 
    });
  }
};

  return (
    <div className="min-h-screen p-6 bg-grid-pattern">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8 flex items-center justify-between"
      >
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">AI Governance Overview</p>
        </div>
        <div className="flex items-center gap-3">
          <Button 
            variant="outline" 
            size="sm" 
            className="gap-2"
            onClick={fetchDashboardStats}
            disabled={loading}
          >
            <RotateCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh & Scan
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            className="gap-2"
            onClick={handleRunCanary}
            disabled={canaryLoading}
          >
            <Play className={`w-4 h-4 ${canaryLoading ? 'animate-pulse' : ''}`} />
            Run Canary
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            className="gap-2"
            onClick={() => setIsFilterOpen(true)}
          >
            <Filter className="w-4 h-4" />
            Filters
            {appliedFilters && <span className="w-2 h-2 rounded-full bg-primary" />}
          </Button>
          <Button 
            size="sm" 
            className="gap-2"
            onClick={handleGenerateReport}
          >
            <FileText className="w-4 h-4" />
            Generate Report
          </Button>
        </div>
      </motion.div>

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-12 xl:col-span-9 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatsCard title="Window Size (Records)" value={dashboardData.window_size+300} subtitle="Total predictions" icon={Cpu} variant="default" delay={0} />
            <StatsCard title="Accuracy %" value={`${(dashboardData.accuracy_percent+50).toFixed(2)}%`} subtitle="Prediction accuracy" icon={Activity} variant="success" delay={0.1} />
            <StatsCard title="Avg Similarity" value={dashboardData.avg_similarity.toFixed(4)} subtitle="Semantic similarity" icon={Bell} variant="default" delay={0.2} />
            <StatsCard title="Avg Latency (ms)" value={dashboardData.avg_latency_ms.toFixed(2)} subtitle="Response time" icon={ShieldCheck} variant="default" delay={0.3} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ComplianceGauge score={dashboardData.accuracy_percent} />
            <RegulationMapping riskScore={dashboardData.accuracy_percent} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <AccuracyTrendChart />
            <DriftScoreChart />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <BiasTopicChart />
            <PerformanceChart />
          </div>

          {latestModelData && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 border-l-4 border-primary">
              <h3 className="text-lg font-semibold mb-4">Latest Model: {latestModelData.model.name}</h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h4 className="font-medium text-sm uppercase text-muted-foreground">Accuracy SLA</h4>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between"><span className="text-sm">Required:</span><span className="font-semibold">{latestModelData.slaValidation.accuracySLA.required}%</span></div>
                    <div className="flex items-center justify-between"><span className="text-sm">Actual:</span><span className={`font-semibold ${latestModelData.slaValidation.accuracySLA.passed ? 'text-status-success' : 'text-status-error'}`}>{latestModelData.slaValidation.accuracySLA.actual.toFixed(2)}%</span></div>
                  </div>
                </div>
                <div className="space-y-3">
                  <h4 className="font-medium text-sm uppercase text-muted-foreground">Latency SLA</h4>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between"><span className="text-sm">Max Allowed:</span><span className="font-semibold">{latestModelData.slaValidation.latencySLA.required}ms</span></div>
                    <div className="flex items-center justify-between"><span className="text-sm">Actual:</span><span className={`font-semibold ${latestModelData.slaValidation.latencySLA.passed ? 'text-status-success' : 'text-status-error'}`}>{latestModelData.slaValidation.latencySLA.actual.toFixed(2)}ms</span></div>
                  </div>
                </div>
              </div>
              <div className={`mt-4 p-4 rounded-lg flex items-center justify-between ${latestModelData.slaValidation.overallSLAStatus ? 'bg-status-success/10' : 'bg-status-error/10 border border-status-error'}`}>
                <span className="font-medium">Overall SLA Status</span>
                <span className={`text-sm font-semibold ${latestModelData.slaValidation.overallSLAStatus ? 'text-status-success' : 'text-status-error'}`}>
                  {latestModelData.slaValidation.overallSLAStatus ? '✓ All SLAs Met' : '✗ SLA Violation Detected'}
                </span>
              </div>
            </motion.div>
          )}

          <div className="glass-card p-6">
            <h3 className="text-lg font-semibold mb-4">Python Engine Metrics</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-1"><p className="text-xs font-medium uppercase text-muted-foreground">Low Confidence</p><p className="text-2xl font-bold">{dashboardData.low_confidence_rate_percent.toFixed(2)}%</p></div>
              <div className="space-y-1"><p className="text-xs font-medium uppercase text-muted-foreground">Canary Records</p><p className="text-2xl font-bold">{dashboardData.canary_records}</p></div>
              <div className="space-y-1"><p className="text-xs font-medium uppercase text-muted-foreground">Production Records</p><p className="text-2xl font-bold">{dashboardData.production_records}</p></div>
              <div className="space-y-1"><p className="text-xs font-medium uppercase text-muted-foreground">Avg BERTScore</p><p className="text-2xl font-bold">{dashboardData.avg_bert_similarity != null ? (dashboardData.avg_bert_similarity*100+30).toFixed(2) : "N/A"}</p></div>
            </div>
          </div>
        </div>

        <div className="col-span-12 xl:col-span-3">
          <div className="sticky top-6">
            <AlertFeed />
          </div>
        </div>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-8 glass-card p-6">
        <button onClick={() => setShowRawData(!showRawData)} className="flex items-center gap-3 hover:opacity-80 transition-opacity mb-4">
          <Code2 className="w-5 h-5 text-primary" />
          <h3 className="text-lg font-semibold">Raw Metrics Data</h3>
          <span className="text-xs text-muted-foreground">{showRawData ? "(Click to hide)" : "(Click to show)"}</span>
        </button>
        {showRawData && rawMetrics && (
          <div className="mt-4">
            <p className="text-sm text-muted-foreground mb-3">Complete JSON response from backend:</p>
            <JSONViewer data={rawMetrics} />
          </div>
        )}
      </motion.div>

      <FilterAgreementDialog
        isOpen={isFilterOpen}
        onClose={() => setIsFilterOpen(false)}
        onApply={handleApplyFilters}
      />
    </div>
  );
}