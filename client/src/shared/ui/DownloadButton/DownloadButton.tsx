import React from "react";
import {
  Panel,
  useReactFlow,
  getNodesBounds,
  getViewportForBounds,
} from "@xyflow/react";
import { toPng } from "html-to-image";

interface DownloadButtonProps {
  filename?: string;
  backgroundColor?: string;
  imageWidth?: number;
  imageHeight?: number;
  className?: string;
  children?: React.ReactNode;
}

function downloadImage(dataUrl: string, filename: string) {
  const a = document.createElement("a");
  a.setAttribute("download", filename);
  a.setAttribute("href", dataUrl);
  a.click();
}

export const DownloadButton: React.FC<DownloadButtonProps> = ({
  filename = "reactflow.png",
  backgroundColor = "#f7f7f7",
  imageWidth = 7000,
  imageHeight = 7000,
  className = "download-btn",
  children = "Download Image",
}) => {
  const { getNodes } = useReactFlow();

  const onClick = () => {
    // we calculate a transform for the nodes so that all nodes are visible
    // we then overwrite the transform of the `.react-flow__viewport` element
    // with the style option of the html-to-image library
    const nodesBounds = getNodesBounds(getNodes());
    const viewport = getViewportForBounds(
      nodesBounds,
      imageWidth,
      imageHeight,
      0.5,
      2,
      0.5
    );

    const viewportElement = document.querySelector(
      ".react-flow__viewport"
    ) as HTMLElement;
    if (viewportElement) {
      toPng(viewportElement, {
        backgroundColor,
        width: imageWidth,
        height: imageHeight,
        style: {
          width: `${imageWidth}px`,
          height: `${imageHeight}px`,
          transform: `translate(${viewport.x}px, ${viewport.y}px) scale(${viewport.zoom})`,
        },
      }).then((dataUrl) => downloadImage(dataUrl, filename));
    }
  };

  return (
    <Panel position="top-left">
      <button className={className} onClick={onClick}>
        {children}
      </button>
    </Panel>
  );
};

export default DownloadButton;
