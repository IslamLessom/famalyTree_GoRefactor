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

  return (
    <>
      <BaseEdge path={edgePath} markerEnd={markerEnd} style={style} />
      <EdgeLabelRenderer>
        <div
          style={{
            position: "absolute",
            transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
            fontSize: 12,
            pointerEvents: "all",
            backgroundColor: "white",
            padding: "2px 6px",
            borderRadius: "4px",
            border: "1px solid #ccc",
            whiteSpace: "nowrap",
          }}
          className="nodrag nopan"
        >
          {data?.label || "бывший супруг"}
        </div>
      </EdgeLabelRenderer>
    </>
  );
}
