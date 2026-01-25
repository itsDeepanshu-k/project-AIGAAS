import { useState } from "react";
import { motion } from "framer-motion";
import { Database, Plus, CheckCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import * as api from "@/lib/api";

interface FormData {
  name: string;
  type: string;
  version: string;
  riskLevel: string;
  sla: {
    minAccuracy?: string;
    maxLatency?: string;
  };
}

export default function ModelRegistry() {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    name: "",
    type: "",
    version: "",
    riskLevel: "",
    sla: {
      minAccuracy: "",
      maxLatency: "",
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.type || !formData.version) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        name: formData.name,
        type: formData.type,
        version: formData.version,
        riskLevel: formData.riskLevel || "medium",
        sla: {
          minAccuracy: formData.sla.minAccuracy ? parseInt(formData.sla.minAccuracy) : 95,
          maxLatency: formData.sla.maxLatency ? parseInt(formData.sla.maxLatency) : 500,
        },
      };

      const response = await api.registerModel(payload);

      if (response.success) {
        // Store the newly registered model ID for dashboard to fetch SLA metrics
        if (response.data && response.data._id) {
          sessionStorage.setItem("latestModelId", response.data._id);
        }
        
        toast({
          title: "Model Registered",
          description: `${formData.name} has been successfully added to the registry.`,
        });

        setFormData({
          name: "",
          type: "",
          version: "",
          riskLevel: "",
          sla: {
            minAccuracy: "",
            maxLatency: "",
          },
        });
      } else {
        toast({
          title: "Registration Failed",
          description: response.message || "Failed to register model",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Model registration error:", error);
      toast({
        title: "Error",
        description: "Failed to register model. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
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
            <Database className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Model Registry</h1>
            <p className="text-sm text-muted-foreground">
              Register new AI models for governance tracking
            </p>
          </div>
        </div>
      </motion.div>

      <div className="max-w-2xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-card p-8"
        >
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Model Name */}
            <div className="space-y-2">
              <Label htmlFor="modelName" className="text-sm font-medium">
                Model Name *
              </Label>
              <Input
                id="modelName"
                placeholder="e.g., GPT-Classifier-v3"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                className="bg-muted border-border"
                required
              />
            </div>

            {/* Model Type */}
            <div className="space-y-2">
              <Label htmlFor="modelType" className="text-sm font-medium">
                Model Type *
              </Label>
              <Select
                value={formData.type}
                onValueChange={(value) =>
                  setFormData({ ...formData, type: value })
                }
              >
                <SelectTrigger className="bg-muted border-border">
                  <SelectValue placeholder="Select model type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="LLM">LLM (Large Language Model)</SelectItem>
                  <SelectItem value="Vision">Vision Model</SelectItem>
                  <SelectItem value="Multimodal">Multimodal</SelectItem>
                  <SelectItem value="Classification">Classification</SelectItem>
                  <SelectItem value="Regression">Regression</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Model Version */}
            <div className="space-y-2">
              <Label htmlFor="version" className="text-sm font-medium">
                Version *
              </Label>
              <Input
                id="version"
                placeholder="e.g., 1.0.0"
                value={formData.version}
                onChange={(e) =>
                  setFormData({ ...formData, version: e.target.value })
                }
                className="bg-muted border-border"
                required
              />
            </div>

            {/* Risk Level */}
            <div className="space-y-2">
              <Label htmlFor="riskLevel" className="text-sm font-medium">
                Risk Level
              </Label>
              <Select
                value={formData.riskLevel}
                onValueChange={(value) =>
                  setFormData({ ...formData, riskLevel: value })
                }
              >
                <SelectTrigger className="bg-muted border-border">
                  <SelectValue placeholder="Select risk level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* SLA Thresholds */}
            <div className="pt-4 border-t border-border">
              <h3 className="text-sm font-medium mb-4 flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-status-success" />
                SLA Thresholds
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="minAccuracy" className="text-sm font-medium">
                    Min Accuracy (%)
                  </Label>
                  <Input
                    id="minAccuracy"
                    type="number"
                    min="0"
                    max="100"
                    placeholder="95"
                    value={formData.sla.minAccuracy}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        sla: { ...formData.sla, minAccuracy: e.target.value },
                      })
                    }
                    className="bg-muted border-border"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="maxLatency" className="text-sm font-medium">
                    Max Latency (ms)
                  </Label>
                  <Input
                    id="maxLatency"
                    type="number"
                    min="0"
                    placeholder="500"
                    value={formData.sla.maxLatency}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        sla: { ...formData.sla, maxLatency: e.target.value },
                      })
                    }
                    className="bg-muted border-border"
                  />
                </div>
              </div>
            </div>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full"
            >
              {isSubmitting ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Registering...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Plus className="w-4 h-4" />
                  Register Model
                </span>
              )}
            </Button>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
