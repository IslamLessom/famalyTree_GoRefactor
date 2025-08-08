import React from "react";
import {
  BaseEdge,
  EdgeLabelRenderer,
  getBezierPath,
  Position,
} from "@xyflow/react";

interface HorizontalEdgeProps {
  id: string;
  sourceX: number;
  sourceY: number;
  targetX: number;
  targetY: number;
  sourcePosition?: Position;
  targetPosition?: Position;
  style?: any;
  markerEnd?: string;
  data?: any;
}

export default function HorizontalEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style = {},
  markerEnd,
  data,
}: HorizontalEdgeProps) {
  // Вычисляем точки для горизонтальной линии
  const centerY = (sourceY + targetY) / 2;

  // Создаем путь: от правой стороны источника к левой стороне цели
  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX: sourceX,
    sourceY: centerY,
    sourcePosition: Position.Right,
    targetX: targetX,
    targetY: centerY,
    targetPosition: Position.Left,
  });

  const edgeStyle = {
    ...style,
    stroke: "url(#horizontalGradient)",
    strokeWidth: 2,
    strokeDasharray: "5,5",
    fill: "none",
    filter: "drop-shadow(0 1px 3px rgba(0,0,0,0.2))",
  };

  return (
    <>
      <defs>
        <linearGradient
          id="horizontalGradient"
          x1="0%"
          y1="0%"
          x2="100%"
          y2="0%"
        >
          <stop offset="0%" stopColor="#ff6b6b" stopOpacity="0.7" />
          <stop offset="50%" stopColor="#ee5a52" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#ff6b6b" stopOpacity="0.7" />
        </linearGradient>
      </defs>
      <BaseEdge path={edgePath} markerEnd={markerEnd} style={edgeStyle} />
      <EdgeLabelRenderer>
        <div
          style={{
            position: "absolute",
            transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
            fontSize: 11,
            fontWeight: 600,
            pointerEvents: "all",
            background: "linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%)",
            color: "white",
            padding: "6px 12px",
            borderRadius: "20px",
            border: "2px solid rgba(255, 255, 255, 0.3)",
            whiteSpace: "nowrap",
            boxShadow: "0 4px 12px rgba(255, 107, 107, 0.4)",
            backdropFilter: "blur(10px)",
            textShadow: "0 1px 2px rgba(0, 0, 0, 0.3)",
          }}
          className="nodrag nopan"
        >
          {data?.label || "бывший супруг"}
        </div>
      </EdgeLabelRenderer>
    </>
  );
}
