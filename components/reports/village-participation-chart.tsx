"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export function VillageParticipationChart({
  data,
}: {
  data: { village: string; totalStudents: number; participatingStudents: number }[];
}) {
  if (data.length === 0) {
    return <p className="py-8 text-center text-sm text-muted-foreground">No students registered yet.</p>;
  }

  return (
    <ResponsiveContainer width="100%" height={Math.max(220, data.length * 44)}>
      <BarChart data={data} layout="vertical" margin={{ top: 8, right: 16, left: 8, bottom: 0 }}>
        <CartesianGrid horizontal={false} stroke="var(--border)" />
        <XAxis type="number" hide allowDecimals={false} />
        <YAxis
          type="category"
          dataKey="village"
          axisLine={false}
          tickLine={false}
          width={90}
          tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
        />
        <Tooltip
          cursor={{ fill: "var(--muted)" }}
          contentStyle={{
            background: "var(--popover)",
            border: "1px solid var(--border)",
            borderRadius: 8,
            fontSize: 12,
          }}
        />
        <Legend wrapperStyle={{ fontSize: 12, color: "var(--muted-foreground)" }} />
        <Bar dataKey="totalStudents" name="Registered" fill="#2a78d6" radius={[0, 4, 4, 0]} maxBarSize={14} />
        <Bar dataKey="participatingStudents" name="Borrowed at least once" fill="#eb6834" radius={[0, 4, 4, 0]} maxBarSize={14} />
      </BarChart>
    </ResponsiveContainer>
  );
}
