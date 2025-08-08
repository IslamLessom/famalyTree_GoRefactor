import { getBezierPath, useInternalNode } from "@xyflow/react";

import { getEdgeParams } from "../../../../utils.ts";

function FloatingEdge({
  id,
  source,
  target,
  markerEnd,
  style,
  label,
  animated,
}: any) {
  const sourceNode = useInternalNode(source);
  const targetNode = useInternalNode(target);

  if (!sourceNode || !targetNode) {
    return null;
  }

  const { sx, sy, tx, ty, sourcePos, targetPos } = getEdgeParams(
    sourceNode as any,
    targetNode as any
  );

  const [edgePath] = getBezierPath({
    sourceX: sx,
    sourceY: sy,
    sourcePosition: sourcePos,
    targetPosition: targetPos,
    targetX: tx,
    targetY: ty,
  });

  const edgeStyle = {
    ...style,
    stroke: "url(#gradient)",
    strokeWidth: 3,
    fill: "none",
    filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.2))",
  };

  return (
    <>
      <defs>
        <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#667eea" stopOpacity="0.8" />
          <stop offset="50%" stopColor="#764ba2" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#667eea" stopOpacity="0.8" />
        </linearGradient>
        <filter id="glow">
          <feGaussianBlur stdDeviation="3" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <path
        id={id}
        className={`react-flow__edge-path ${animated ? "animated" : ""}`}
        d={edgePath}
        markerEnd={markerEnd}
        style={edgeStyle}
        filter="url(#glow)"
      />
    </>
  );
}

export default FloatingEdge;
