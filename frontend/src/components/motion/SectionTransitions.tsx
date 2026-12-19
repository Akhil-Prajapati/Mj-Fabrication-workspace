import React from "react";

/**
 * Architectural angled SVG seam divider so sections flow like one
 * continuous crafted surface rather than stacked rectangular boxes.
 * Paths are inset vertically so the 2.5px orange stroke never clips.
 */
export const ArchitecturalDivider: React.FC<{
  topColor?: string;
  bottomColor: string;
  variant?: "slant-left" | "slant-right" | "truss-peak" | "step";
  accentLine?: boolean;
}> = ({
  topColor = "transparent",
  bottomColor,
  variant = "slant-left",
  accentLine = false,
}) => {
  const paths = {
    "slant-left": { d: "M0,46 L1440,4 L1440,58 L0,58 Z", line: "M0,46 L1440,4" },
    "slant-right": { d: "M0,4 L1440,46 L1440,58 L0,58 Z", line: "M0,4 L1440,46" },
    "truss-peak": {
      d: "M0,48 L720,6 L1440,48 L1440,58 L0,58 Z",
      line: "M0,48 L720,6 L1440,48",
    },
    step: {
      d: "M0,38 L420,38 L460,14 L1440,14 L1440,58 L0,58 Z",
      line: "M0,38 L420,38 L460,14 L1440,14",
    },
  };
  const cfg = paths[variant];

  return (
    <div
      aria-hidden="true"
      className="relative z-10 w-full overflow-hidden leading-none -mt-px -mb-px select-none pointer-events-none"
      style={{ backgroundColor: topColor }}
    >
      <svg
        viewBox="0 0 1440 58"
        preserveAspectRatio="none"
        className="block w-full h-9 sm:h-12 lg:h-14"
      >
        <path d={cfg.d} fill={bottomColor} />
        {accentLine && (
          <path
            d={cfg.line}
            fill="none"
            stroke="#EA6A1A"
            strokeWidth="2.5"
            vectorEffect="non-scaling-stroke"
          />
        )}
      </svg>
    </div>
  );
};
