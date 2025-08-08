import React from "react";
import { Tooltip } from "antd";
import { InfoCircleOutlined } from "@ant-design/icons";
import styled from "styled-components";

interface ParentInfoIconProps {
  actualParentName: string;
  actualParentInfo?: string;
  position?: "top-left" | "top-right" | "bottom-left" | "bottom-right";
}

const IconContainer = styled.div<{ $position: string }>`
  position: absolute;
  z-index: 10;
  cursor: pointer;

  ${({ $position }) => {
    switch ($position) {
      case "top-left":
        return `
          top: 5px;
          left: 5px;
        `;
      case "top-right":
        return `
          top: 5px;
          right: 5px;
        `;
      case "bottom-left":
        return `
          bottom: 5px;
          left: 5px;
        `;
      case "bottom-right":
        return `
          bottom: 5px;
          right: 5px;
        `;
      default:
        return `
          top: 5px;
          left: 5px;
        `;
    }
  }}
`;

const StyledIcon = styled(InfoCircleOutlined)`
  color: #1890ff;
  font-size: 16px;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 50%;
  padding: 2px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);

  &:hover {
    color: #40a9ff;
    transform: scale(1.1);
  }
`;

export const ParentInfoIcon: React.FC<ParentInfoIconProps> = ({
  actualParentName,
  actualParentInfo,
  position = "top-left",
}) => {
  const tooltipContent = (
    <div>
      <div>
        <strong>Живет с:</strong> {actualParentName}
      </div>
      {actualParentInfo && (
        <div style={{ marginTop: "4px" }}>
          <strong>Информация:</strong> {actualParentInfo}
        </div>
      )}
    </div>
  );

  return (
    <IconContainer $position={position}>
      <Tooltip
        title={tooltipContent}
        placement="right"
        overlayStyle={{ maxWidth: "300px" }}
      >
        <StyledIcon />
      </Tooltip>
    </IconContainer>
  );
};
