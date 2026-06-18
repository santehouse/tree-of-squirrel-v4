// Pre-rendered Lucide icon paths as inline SVG — no DOM wrapper, no event issues.
import iconPathsRaw from "./iconPaths.json";

const iconPaths = iconPathsRaw as Record<string, string>;

interface SvgIconProps {
  name: string;
  size: number;
  color?: string;
  strokeWidth?: number;
  cx: number;    // center x in parent SVG coordinate space
  cy: number;    // center y
}

export function SvgIcon({ name, size, color = "#fff", strokeWidth = 1.6, cx, cy }: SvgIconProps) {
  const paths = iconPaths[name];
  if (!paths) return null;

  // Icons are drawn on a 24x24 viewBox. Scale to `size` and center on (cx, cy).
  const scale = size / 24;
  const tx = cx - size / 2;
  const ty = cy - size / 2;

  return (
    <g
      transform={`translate(${tx}, ${ty}) scale(${scale})`}
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ pointerEvents: "none" }}
      dangerouslySetInnerHTML={{ __html: paths }}
    />
  );
}
