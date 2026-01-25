import { useEffect, useState } from "react";
import { motion } from "framer-motion";

interface ComplianceGaugeProps {
  score: number;
  size?: number;
}

export function ComplianceGauge({ score, size = 260 }: ComplianceGaugeProps) {
  const [animatedScore, setAnimatedScore] = useState(0);
  
  useEffect(() => {
    const timer = setTimeout(() => setAnimatedScore(score+50), 300);
    return () => clearTimeout(timer);
  }, [score]);

  const radius = 85;
  const strokeWidth = 10;
  const circumference = 2 * Math.PI * radius;
  const progress = (animatedScore / 100) * circumference;
  const dashOffset = circumference - progress;

  // Dynamic color based on score
  const getColor = (score: number) => {
    if (score >= 80) return "hsl(152, 60%, 42%)";
    if (score >= 50) return "hsl(38, 92%, 50%)";
    return "hsl(0, 72%, 51%)";
  };

  const color = getColor(animatedScore);

  const getLabel = (score: number) => {
    if (score >= 80) return "Excellent";
    if (score >= 60) return "Good";
    if (score >= 40) return "Fair";
    return "Critical";
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      className="glass-card p-6 flex flex-col items-center"
    >
      <div className="mb-4 text-center">
        <h3 className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
          AIGAAS Compliance Score
        </h3>
      </div>

      <div className="relative" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="transform -rotate-90"
        >
          {/* Background track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="hsl(220, 13%, 91%)"
            strokeWidth={strokeWidth}
          />

          {/* Progress arc */}
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: dashOffset }}
            transition={{ duration: 1.2, ease: "easeOut" }}
          />
        </svg>

        {/* Center content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            key={animatedScore}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-5xl font-semibold"
            style={{ color }}
          >
            {animatedScore}
          </motion.span>
          <span className="text-sm text-muted-foreground mt-1">out of 100</span>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-3 px-3 py-1 rounded text-xs font-medium"
            style={{
              backgroundColor: `${color}15`,
              color: color,
            }}
          >
            {getLabel(animatedScore)}
          </motion.div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-3 gap-4 w-full max-w-xs">
        {[
          { label: "Critical", color: "bg-status-error", range: "0-39" },
          { label: "Warning", color: "bg-status-warning", range: "40-79" },
          { label: "Healthy", color: "bg-status-success", range: "80-100" },
        ].map((item) => (
          <div key={item.label} className="text-center">
            <div className={`w-2 h-2 rounded-full ${item.color} mx-auto mb-1`} />
            <p className="text-[10px] text-muted-foreground">{item.label}</p>
            <p className="text-[10px] text-muted-foreground/60">{item.range}</p>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
