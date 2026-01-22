function computeRisk(metrics, sla) {
  let score = 0;
  let breaches = [];

  // 1. Accuracy Check (Weight increased)
  if (metrics.accuracy_percent < sla.minAccuracy) {
    const gap = sla.minAccuracy - metrics.accuracy_percent;
    
    // Naya logic: Agar gap 20% se zyada hai, toh seedha 60 points penalty
    if (gap > 20) {
      score += 60; 
    } else {
      score += 35;
    }
    
    breaches.push({ 
      metric: "accuracy", 
      msg: `Accuracy (${metrics.accuracy_percent}%) below SLA (${sla.minAccuracy}%)` 
    });
  }

  // 2. Latency Check
  if (metrics.avg_latency_ms > sla.maxLatencyMs) {
    score += 25;
    breaches.push({ metric: "latency", msg: `Latency (${metrics.avg_latency_ms}ms) exceeds SLA` });
  }

  // Determine Level (Strict Levels)
  let level = "LOW";
  if (score >= 30) level = "MEDIUM";
  if (score >= 50) level = "HIGH";
  if (score >= 75) level = "CRITICAL"; // 60+25 = 85 (Critical)

  return { riskScore: score, riskLevel: level, breaches };
}
module.exports = { computeRisk };