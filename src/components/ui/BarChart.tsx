"use client";
import React from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
} from "recharts";

type DataPoint = {
  month: string; // e.g. "January", "February"
  count: number;
};

type Props = {
  data: DataPoint[];
};

// ✅ Shorten month for X-axis
const shortMonth = (month: string) => month.substring(0, 3);

const BarChart: React.FC<Props> = ({ data }) => {
  return (
    <div className="h-72 w-full bg-white rounded-lg">
      <ResponsiveContainer>
        <LineChart
          data={data}
          margin={{ top: 10, right: 30, left: 0, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            dataKey="month"
            tickFormatter={shortMonth} // 👈 Show short month (Jan, Feb...)
            tickLine={false}
            axisLine={false}
          />
          <YAxis allowDecimals={false} />
          <Tooltip
            formatter={(value: number) => `${value} users`}
            labelFormatter={(label) => label} // 👈 Keep full month (July, August...)
          />
          <Legend />
          <Line
            type="monotone"
            dataKey="count"
            name="Users Created"
            stroke="#4f46e5"
            strokeWidth={1}
            dot={{ r: 4, fill: "#4f46e5" }}
            activeDot={{ r: 6 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default BarChart;
