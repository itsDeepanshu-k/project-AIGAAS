import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { BarChart3 } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import * as api from "@/lib/api";

interface BiasData {
  topic: string;
  accuracy: number;
  color: string;
}

const COLORS = [
  "hsl(210, 100%, 52%)",
  "hsl(38, 92%, 50%)",
  "hsl(152, 60%, 42%)",
  "hsl(280, 60%, 50%)",
  "hsl(340, 70%, 50%)",
];

const DEFAULT_DATA: BiasData[] = [
  { topic: "Technology", accuracy: 94, color: "hsl(210, 100%, 52%)" },
  { topic: "History", accuracy: 87, color: "hsl(38, 92%, 50%)" },
  { topic: "Science", accuracy: 91, color: "hsl(152, 60%, 42%)" },
  { topic: "Literature", accuracy: 82, color: "hsl(280, 60%, 50%)" },
  { topic: "Mathematics", accuracy: 96, color: "hsl(340, 70%, 50%)" },
];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-card border border-border rounded-lg p-3 shadow-lg">
        <p className="text-xs font-medium mb-1">{label}</p>
        <p className="text-xs" style={{ color: payload[0].payload.color }}>
          Accuracy: {payload[0].value}%
        </p>
      </div>
    );
  }
  return null;
};

export function BiasTopicChart() {
  const [data, setData] = useState<BiasData[]>(DEFAULT_DATA);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBiasData = async () => {
      try {
        setLoading(true);
        const response = await api.getBiasMetrics();
        
        if (response.success && response.data) {
          if (Array.isArray(response.data)) {
            const formattedData = response.data.map((item: any, index: number) => ({
              topic: item.topic || item.category || item.name || `Category ${index + 1}`,
              accuracy: item.accuracy || item.score || 90,
              color: COLORS[index % COLORS.length],
            }));
            setData(formattedData);
          } else if (response.data.biasMetrics && Array.isArray(response.data.biasMetrics)) {
            const formattedData = response.data.biasMetrics.map((item: any, index: number) => ({
              topic: item.topic || item.category || item.name || `Category ${index + 1}`,
              accuracy: item.accuracy || item.score || 90,
              color: COLORS[index % COLORS.length],
            }));
            setData(formattedData);
          }
        }
      } catch (error) {
        console.error("Failed to fetch bias data:", error);
        setData(DEFAULT_DATA);
      } finally {
        setLoading(false);
      }
    };

    fetchBiasData();
  }, []);
  return (    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.4 }}
      className="glass-card p-5"
    >
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-primary" />
          <h3 className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
            Bias by Topic
          </h3>
        </div>
        <p className="text-xs text-muted-foreground">Accuracy comparison across topics</p>
      </div>

      <div className="h-[200px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical">
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="hsl(220, 13%, 91%)"
              horizontal={false}
            />
            <XAxis
              type="number"
              domain={[0, 100]}
              axisLine={false}
              tickLine={false}
              tick={{ fill: "hsl(220, 9%, 46%)", fontSize: 11 }}
              tickFormatter={(value) => `${value}%`}
            />
            <YAxis
              type="category"
              dataKey="topic"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "hsl(220, 9%, 46%)", fontSize: 11 }}
              width={80}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="accuracy" radius={[0, 4, 4, 0]} barSize={20}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}
