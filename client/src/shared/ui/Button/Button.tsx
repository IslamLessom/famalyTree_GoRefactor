import React from "react";
import { Button as AntButton } from "antd";

interface ButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  type?: "primary" | "dashed" | "link" | "text" | "default";
  size?: "small" | "middle" | "large";
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  style?: React.CSSProperties;
  className?: string;
  htmlType?: "button" | "submit" | "reset";
}

export const Button: React.FC<ButtonProps> = ({
  children,
  onClick,
  type = "default",
  size = "middle",
  disabled = false,
  loading = false,
  icon,
  style,
  className,
  htmlType = "button",
}) => {
  return (
    <AntButton
      type={type}
      size={size}
      disabled={disabled}
      loading={loading}
      icon={icon}
      onClick={onClick}
      style={style}
      className={className}
      htmlType={htmlType}
    >
      {children}
    </AntButton>
  );
};

export default Button;
