import React from "react";
import { Input } from "antd";

const { Search } = Input;

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  allowClear?: boolean;
  size?: "small" | "middle" | "large";
  style?: React.CSSProperties;
  className?: string;
}

export const SearchInput: React.FC<SearchInputProps> = ({
  value,
  onChange,
  placeholder = "Поиск...",
  allowClear = true,
  size = "middle",
  style,
  className,
}) => {
  return (
    <Input
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      allowClear={allowClear}
      size={size}
      style={style}
      className={className}
    />
  );
};

export default SearchInput;
