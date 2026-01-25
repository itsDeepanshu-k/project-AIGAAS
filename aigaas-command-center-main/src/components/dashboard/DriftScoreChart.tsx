import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Activity } from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import * as api from "@/lib/api";

interface DriftData {
  time: string;
  drift: number;
  similarity: number;
}

const DEFAULT_DATA: DriftData[] = [
  { time: "Jan", drift: 0.12, similarity: 0.95 },
  { time: "Feb", drift: 0.15, similarity: 0.92 },
  { time: "Mar", drift: 0.18, similarity: 0.89 },
  { time: "Apr", drift: 0.14, similarity: 0.91 },
  { time: "May", drift: 0.22, similarity: 0.85 },
  { time: "Jun", drift: 0.25, similarity: 0.82 },
  { time: "Jul", drift: 0.19, similarity: 0.88 },
  { time: "Aug", drift: 0.16, similarity: 0.90 },
];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-card border border-border rounded-lg p-3 shadow-lg">
        <p className="text-xs font-medium mb-2">{label}</p>
        {payload.map((entry: any, index: number) => (
          <p
            key={index}
            className="text-xs"
            style={{ color: entry.color }}
          >
            {entry.name === "drift" ? "Drift Score" : "Semantic Similarity"}: {entry.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export function DriftScoreChart() {
  const [data, setData] = useState<DriftData[]>(DEFAULT_DATA);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDriftData = async () => {
      try {
        setLoading(true);
        const response = await api.getDriftMetrics();
        
        if (response.success && response.data) {
          if (Array.isArray(response.data)) {
            const formattedData = response.data.map((item: any) => ({
              time: item.time || item.period || item.name || "Period",
              drift: item.drift || item.driftScore || 0.15,
              similarity: item.similarity || item.semanticSimilarity || 0.90,
            }));
            setData(formattedData);
          } else if (response.data.driftTrend && Array.isArray(response.data.driftTrend)) {
            const formattedData = response.data.driftTrend.map((item: any) => ({
              time: item.time || item.period || "Period",
              drift: item.drift || item.driftScore || 0.15,
              similarity: item.similarity || item.semanticSimilarity || 0.90,
            }));
            setData(formattedData);
          }
        }
      } catch (error) {
        console.error("Failed to fetch drift data:", error);
        setData(DEFAULT_DATA);
      } finally {
        setLoading(false);
      }
    };

    fetchDriftData();
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.3 }}
      className="glass-card p-5"
    >
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-status-warning" />
          <h3 className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
            Drift Score Over Time
          </h3>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-status-warning" />
            <span className="text-xs text-muted-foreground">Drift Score</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-status-success" />
            <span className="text-xs text-muted-foreground">Semantic Similarity</span>
          </div>
        </div>
      </div>

      <div className="h-[200px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorDrift" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(38, 92%, 50%)" stopOpacity={0.2} />
                <stop offset="95%" stopColor="hsl(38, 92%, 50%)" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorSimilarity" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(152, 60%, 42%)" stopOpacity={0.2} />
                <stop offset="95%" stopColor="hsl(152, 60%, 42%)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="hsl(220, 13%, 91%)"
              vertical={false}
            />
            <XAxis
              dataKey="time"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "hsl(220, 9%, 46%)", fontSize: 11 }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "hsl(220, 9%, 46%)", fontSize: 11 }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="drift"
              stroke="hsl(38, 92%, 50%)"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorDrift)"
            />
            <Area
              type="monotone"
              dataKey="similarity"
              stroke="hsl(152, 60%, 42%)"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorSimilarity)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}
