import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Filter, X, Check, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

interface FilterAgreementDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (filters: FilterSettings) => void;
}

export interface FilterSettings {
  showHighRisk: boolean;
  showMediumRisk: boolean;
  showLowRisk: boolean;
  showActiveModels: boolean;
  showInactiveModels: boolean;
}

export function FilterAgreementDialog({ isOpen, onClose, onApply }: FilterAgreementDialogProps) {
  const [agreed, setAgreed] = useState(false);
  const [filters, setFilters] = useState<FilterSettings>({
    showHighRisk: true,
    showMediumRisk: true,
    showLowRisk: true,
    showActiveModels: true,
    showInactiveModels: false,
  });

  const handleApply = () => {
    if (agreed) {
      onApply(filters);
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50"
            onClick={onClose}
          />
          
          {/* Dialog */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", duration: 0.3 }}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-md"
          >
            <div className="glass-card p-6 shadow-xl">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Filter className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold">Filter Options</h2>
                    <p className="text-xs text-muted-foreground">Customize your dashboard view</p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 rounded-lg hover:bg-muted transition-colors"
                >
                  <X className="w-4 h-4 text-muted-foreground" />
                </button>
              </div>

              {/* Filter Options */}
              <div className="space-y-4 mb-6">
                <div className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
                  Risk Levels
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="high-risk" className="text-sm">High Risk Models</Label>
                    <Switch
                      id="high-risk"
                      checked={filters.showHighRisk}
                      onCheckedChange={(checked) => setFilters(prev => ({ ...prev, showHighRisk: checked }))}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="medium-risk" className="text-sm">Medium Risk Models</Label>
                    <Switch
                      id="medium-risk"
                      checked={filters.showMediumRisk}
                      onCheckedChange={(checked) => setFilters(prev => ({ ...prev, showMediumRisk: checked }))}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="low-risk" className="text-sm">Low Risk Models</Label>
                    <Switch
                      id="low-risk"
                      checked={filters.showLowRisk}
                      onCheckedChange={(checked) => setFilters(prev => ({ ...prev, showLowRisk: checked }))}
                    />
                  </div>
                </div>

                <div className="border-t border-border my-4" />

                <div className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
                  Model Status
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="active" className="text-sm">Active Models</Label>
                    <Switch
                      id="active"
                      checked={filters.showActiveModels}
                      onCheckedChange={(checked) => setFilters(prev => ({ ...prev, showActiveModels: checked }))}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="inactive" className="text-sm">Inactive Models</Label>
                    <Switch
                      id="inactive"
                      checked={filters.showInactiveModels}
                      onCheckedChange={(checked) => setFilters(prev => ({ ...prev, showInactiveModels: checked }))}
                    />
                  </div>
                </div>
              </div>

              {/* User Agreement */}
              <div className="bg-muted/50 rounded-lg p-4 mb-6">
                <div className="flex items-start gap-3">
                  <Shield className="w-5 h-5 text-primary mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-medium mb-2">Data Usage Agreement</p>
                    <p className="text-xs text-muted-foreground mb-3">
                      By applying these filters, you acknowledge that the filtered view may exclude 
                      critical risk indicators. Always refer to the complete dashboard for compliance reporting.
                    </p>
                    <div className="flex items-center gap-2">
                      <Switch
                        id="agreement"
                        checked={agreed}
                        onCheckedChange={setAgreed}
                      />
                      <Label htmlFor="agreement" className="text-xs">
                        I understand and agree to these terms
                      </Label>
                    </div>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3">
                <Button variant="outline" className="flex-1" onClick={onClose}>
                  Cancel
                </Button>
                <Button 
                  className="flex-1 gap-2" 
                  onClick={handleApply}
                  disabled={!agreed}
                >
                  <Check className="w-4 h-4" />
                  Apply Filters
                </Button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
