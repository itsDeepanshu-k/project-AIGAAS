import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { RefreshCw, Code2, AlertCircle, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { JSONViewer } from "@/components/JSONViewer";
import { useToast } from "@/hooks/use-toast";
import * as api from "@/lib/api";

interface APIEndpoint {
  name: string;
  path: string;
  method: string;
  data: any;
  loading: boolean;
  error: string | null;
  timestamp: string;
}

export default function APIExplorer() {
  const { toast } = useToast();
  const [endpoints, setEndpoints] = useState<APIEndpoint[]>([
    {
      name: "Dashboard Stats",
      path: "/api/monitoring/realtime",
      method: "GET",
      data: null,
      loading: false,
      error: null,
      timestamp: "",
    },
    {
      name: "Drift Metrics",
      path: "/api/monitoring/drift",
      method: "GET",
      data: null,
      loading: false,
      error: null,
      timestamp: "",
    },
    {
      name: "Bias Metrics",
      path: "/api/monitoring/bias",
      method: "GET",
      data: null,
      loading: false,
      error: null,
      timestamp: "",
    },
    {
      name: "Alert Feed",
      path: "/api/alerts/feed",
      method: "GET",
      data: null,
      loading: false,
      error: null,
      timestamp: "",
    },
    {
      name: "Models List",
      path: "/api/models",
      method: "GET",
      data: null,
      loading: false,
      error: null,
      timestamp: "",
    },
  ]);

  const fetchAllEndpoints = async () => {
    const updatedEndpoints = [...endpoints];

    // Fetch Dashboard Stats
    try {
      updatedEndpoints[0].loading = true;
      const response = await api.getDashboardStats();
      updatedEndpoints[0].data = response;
      updatedEndpoints[0].error = null;
      updatedEndpoints[0].timestamp = new Date().toISOString();
    } catch (err: any) {
      updatedEndpoints[0].error = err.message;
    } finally {
      updatedEndpoints[0].loading = false;
    }

    // Fetch Drift Metrics
    try {
      updatedEndpoints[1].loading = true;
      const response = await api.getDriftMetrics();
      updatedEndpoints[1].data = response;
      updatedEndpoints[1].error = null;
      updatedEndpoints[1].timestamp = new Date().toISOString();
    } catch (err: any) {
      updatedEndpoints[1].error = err.message;
    } finally {
      updatedEndpoints[1].loading = false;
    }

    // Fetch Bias Metrics
    try {
      updatedEndpoints[2].loading = true;
      const response = await api.getBiasMetrics();
      updatedEndpoints[2].data = response;
      updatedEndpoints[2].error = null;
      updatedEndpoints[2].timestamp = new Date().toISOString();
    } catch (err: any) {
      updatedEndpoints[2].error = err.message;
    } finally {
      updatedEndpoints[2].loading = false;
    }

    // Fetch Alert Feed
    try {
      updatedEndpoints[3].loading = true;
      const response = await api.getAlertFeed();
      updatedEndpoints[3].data = response;
      updatedEndpoints[3].error = null;
      updatedEndpoints[3].timestamp = new Date().toISOString();
    } catch (err: any) {
      updatedEndpoints[3].error = err.message;
    } finally {
      updatedEndpoints[3].loading = false;
    }

    // Fetch Models List
    try {
      updatedEndpoints[4].loading = true;
      const response = await api.getModelsList();
      updatedEndpoints[4].data = response;
      updatedEndpoints[4].error = null;
      updatedEndpoints[4].timestamp = new Date().toISOString();
    } catch (err: any) {
      updatedEndpoints[4].error = err.message;
    } finally {
      updatedEndpoints[4].loading = false;
    }

    setEndpoints(updatedEndpoints);
    toast({
      title: "Refresh Complete",
      description: "All API endpoints data refreshed successfully",
    });
  };

  useEffect(() => {
    fetchAllEndpoints();
  }, []);

  const JSONDisplay = ({ data }: { data: any }) => (
    <pre className="bg-muted/50 p-4 rounded-lg overflow-auto max-h-96 text-xs text-foreground font-mono">
      {JSON.stringify(data, null, 2)}
    </pre>
  );

  return (
    <div className="min-h-screen p-6 bg-grid-pattern">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
              <Code2 className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">API Explorer</h1>
              <p className="text-sm text-muted-foreground">
                View all endpoint responses in real-time
              </p>
            </div>
          </div>
          <Button onClick={fetchAllEndpoints} className="gap-2">
            <RefreshCw className="w-4 h-4" />
            Refresh All
          </Button>
        </div>
      </motion.div>

      {/* Endpoints Grid */}
      <div className="space-y-6">
        {endpoints.map((endpoint, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="glass-card p-6"
          >
            {/* Endpoint Header */}
            <div className="flex items-start justify-between mb-4 pb-4 border-b border-border">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="px-2 py-1 rounded bg-primary/10 text-primary text-xs font-semibold">
                    {endpoint.method}
                  </span>
                  <code className="text-sm font-mono">{endpoint.path}</code>
                </div>
                <h3 className="text-lg font-semibold">{endpoint.name}</h3>
              </div>
              <div className="text-right">
                {endpoint.loading ? (
                  <div className="text-xs text-muted-foreground animate-spin">⟳</div>
                ) : endpoint.error ? (
                  <div className="flex items-center gap-2 text-destructive">
                    <AlertCircle className="w-4 h-4" />
                    <span className="text-xs">Error</span>
                  </div>
                ) : endpoint.data ? (
                  <div className="flex items-center gap-2 text-status-success">
                    <CheckCircle className="w-4 h-4" />
                    <span className="text-xs">Success</span>
                  </div>
                ) : null}
              </div>
            </div>

            {/* Endpoint Metadata */}
            {endpoint.timestamp && (
              <div className="text-xs text-muted-foreground mb-3">
                Last updated: {new Date(endpoint.timestamp).toLocaleTimeString()}
              </div>
            )}

            {/* Error Display */}
            {endpoint.error && (
              <div className="bg-destructive/10 border border-destructive/20 rounded p-3 mb-4">
                <p className="text-sm text-destructive">{endpoint.error}</p>
              </div>
            )}

            {/* JSON Response */}
            {endpoint.data && !endpoint.error ? (
              <div>
                <p className="text-sm font-medium mb-2 text-muted-foreground">JSON Response:</p>
                <JSONDisplay data={endpoint.data} />
              </div>
            ) : endpoint.loading ? (
              <div className="text-center py-4 text-muted-foreground">
                <p>Loading data...</p>
              </div>
            ) : null}
          </motion.div>
        ))}
      </div>

      {/* Summary Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: endpoints.length * 0.1 + 0.2 }}
        className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4"
      >
        <div className="glass-card p-4 text-center">
          <p className="text-2xl font-bold text-primary">
            {endpoints.filter((e) => e.data && !e.error).length}
          </p>
          <p className="text-xs text-muted-foreground">Successful Endpoints</p>
        </div>
        <div className="glass-card p-4 text-center">
          <p className="text-2xl font-bold text-destructive">
            {endpoints.filter((e) => e.error).length}
          </p>
          <p className="text-xs text-muted-foreground">Failed Endpoints</p>
        </div>
        <div className="glass-card p-4 text-center">
          <p className="text-2xl font-bold text-muted-foreground">
            {endpoints.filter((e) => e.loading).length}
          </p>
          <p className="text-xs text-muted-foreground">Loading</p>
        </div>
      </motion.div>
    </div>
  );
}
