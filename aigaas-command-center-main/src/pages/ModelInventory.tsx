import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Boxes, Search, Filter, MoreVertical, Cpu, Eye, Zap } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import * as api from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

interface Model {
  _id: string;
  name: string;
  type: string;
  orgId: string;
  status: "active" | "warning" | "inactive";
  accuracy?: number;
  latency?: number;
  version?: string;
  riskLevel?: string;
  updatedAt?: string;
}

const statusConfig = {
  active: { label: "Active", className: "bg-status-success/10 text-status-success" },
  warning: { label: "Warning", className: "bg-status-warning/10 text-status-warning" },
  inactive: { label: "Inactive", className: "bg-muted text-muted-foreground" },
};

export default function ModelInventory() {
  const [models, setModels] = useState<Model[]>([]);
  const [filteredModels, setFilteredModels] = useState<Model[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const fetchModels = async () => {
      try {
        setLoading(true);
        const response = await api.getModelsList();
        
        if (response.success && response.data) {
          const modelsList = Array.isArray(response.data) ? response.data : [];
          setModels(modelsList);
          setFilteredModels(modelsList);
        } else {
          setError("Failed to load models");
        }
      } catch (err) {
        console.error("Failed to fetch models:", err);
        setError("Failed to load models. Please try again later.");
        toast({
          title: "Error",
          description: "Failed to load models",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchModels();
  }, [toast]);

  useEffect(() => {
    const filtered = models.filter((model) =>
      model.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      model.type.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredModels(filtered);
  }, [searchTerm, models]);

  const getModelStatus = (model: Model) => {
    return model.status || "active";
  };

  const getLastUpdated = (updatedAt?: string) => {
    if (!updatedAt) return "Recently";
    const date = new Date(updatedAt);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return `${diffMins} minutes ago`;
    if (diffHours < 24) return `${diffHours} hours ago`;
    if (diffDays < 7) return `${diffDays} days ago`;
    return "Over a week ago";
  };

  if (loading) {
    return (
      <div className="min-h-screen p-6 bg-grid-pattern flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">Loading models...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6 bg-grid-pattern">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-status-success/10 flex items-center justify-center">
              <Boxes className="w-5 h-5 text-status-success" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">Model Inventory</h1>
              <p className="text-sm text-muted-foreground">
                {filteredModels.length} models registered
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Search & Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex items-center gap-4 mb-6"
      >
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search models..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-muted border-border"
          />
        </div>
        <Button variant="outline" size="sm" className="gap-2">
          <Filter className="w-4 h-4" />
          Filters
        </Button>
      </motion.div>

      {/* Models Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredModels.map((model, index) => {
          const status = statusConfig[getModelStatus(model) as keyof typeof statusConfig];
          return (
            <motion.div
              key={model._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + index * 0.05 }}
              className="glass-card p-5 hover:border-primary/20 transition-colors duration-200 cursor-pointer group"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Cpu className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-medium text-sm">{model.name}</h3>
                    <p className="text-xs text-muted-foreground">{model.orgId}</p>
                  </div>
                </div>
                <button className="p-1.5 rounded-lg hover:bg-muted transition-colors opacity-0 group-hover:opacity-100">
                  <MoreVertical className="w-4 h-4 text-muted-foreground" />
                </button>
              </div>

              <div className="flex items-center gap-2 mb-4">
                <span className="text-xs font-medium px-2 py-1 rounded bg-muted text-muted-foreground">
                  {model.type}
                </span>
                <span className={cn("text-xs font-medium px-2 py-1 rounded", status.className)}>
                  {status.label}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border">
                <div className="flex items-center gap-2">
                  <Eye className="w-3.5 h-3.5 text-primary" />
                  <div>
                    <p className="text-xs text-muted-foreground">Accuracy</p>
                    <p className="text-sm font-medium">{model.accuracy || "N/A"}%</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Zap className="w-3.5 h-3.5 text-status-warning" />
                  <div>
                    <p className="text-xs text-muted-foreground">Latency</p>
                    <p className="text-sm font-medium">{model.latency || "N/A"}ms</p>
                  </div>
                </div>
              </div>

              <p className="text-[10px] text-muted-foreground mt-4">
                Updated {getLastUpdated(model.updatedAt)}
              </p>
            </motion.div>
          );
        })}
      </div>

      {filteredModels.length === 0 && !loading && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No models found</p>
        </div>
      )}
    </div>
  );
}
