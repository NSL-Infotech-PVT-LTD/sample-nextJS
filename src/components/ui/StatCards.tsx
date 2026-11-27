import React, { useEffect, useRef, useState } from "react";

interface StatCardProps {
  title: string;
  icon?: React.ReactNode;
  value: number | string;
  className?: string;
  onClick?: () => void;
  duration?: number; // animation duration in ms
}

const StatCard: React.FC<StatCardProps> = ({
  title,
  icon,
  value,
  className = "",
  onClick,
  duration = 800, // faster animation by default
}) => {
  const [animatedValue, setAnimatedValue] = useState<number>(0);
  const frameRef = useRef<number>(0);

  const isNumber = typeof value === "number";

  useEffect(() => {
    if (!isNumber) return; // skip for strings

    const start = performance.now();
    const target = value as number;

    const animate = (time: number) => {
      const progress = Math.min((time - start) / duration, 1);
      setAnimatedValue(Math.floor(progress * target));
      if (progress < 1) {
        frameRef.current = requestAnimationFrame(animate);
      }
    };

    frameRef.current = requestAnimationFrame(animate);

    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [value, duration, isNumber]);

  return (
    <div
      onClick={onClick}
      className={`cursor-pointer rounded-2xl transition-transform transform hover:scale-[1.03] active:scale-[0.97] ${className}`}
    >
      <div className="rounded-2xl bg-white shadow-md hover:shadow-lg transition-all p-4">
        {/* Title */}
        <h4 className="text-sm font-semibold text-gray-500">{title}</h4>

        {/* Number + Icon row */}
        <div className="flex items-center justify-between mt-1">
          <p className="text-3xl font-bold text-gray-900 transition-all duration-200">
            {isNumber ? animatedValue.toLocaleString() : value}
          </p>

          {icon && (
            <div className="p-3 rounded-lg flex items-center justify-center w-12 h-12 flex-shrink-0 transition-transform duration-300 group-hover:rotate-6">
              {icon}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StatCard;
