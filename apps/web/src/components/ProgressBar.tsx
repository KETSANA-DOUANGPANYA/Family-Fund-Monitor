export function ProgressBar({ percent, size = "md" }: { percent: number; size?: "md" | "lg" }) {
  const clamped = Math.min(Math.max(percent, 0), 100);
  return (
    <div className={`progress ${size === "lg" ? "lg" : ""}`}>
      <div style={{ width: `${clamped}%` }} />
    </div>
  );
}
