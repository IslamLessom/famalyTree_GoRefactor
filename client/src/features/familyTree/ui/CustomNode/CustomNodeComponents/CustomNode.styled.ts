import { Handle } from "@xyflow/react";
import styled from "styled-components";

export const NodeContainer = styled.div`
  display: flex;
  gap: 10px;
  flex-direction: column-reverse;
  position: relative;
`;

export const Node = styled.div`
  border-radius: 16px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  height: 220px;
  width: 450px;
  display: flex;
  align-items: center;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2), 0 4px 10px rgba(0, 0, 0, 0.1);
  position: relative;
  transition: all 0.3s ease;
  border: 2px solid rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);

  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3), 0 8px 20px rgba(0, 0, 0, 0.2);
    border-color: rgba(255, 255, 255, 0.3);
  }

  .react-flow__handle {
    background: rgba(255, 255, 255, 0.8);
    width: 12px;
    height: 12px;
    border-radius: 50%;
    border: 2px solid #667eea;
    transition: all 0.2s ease;
  }

  .react-flow__handle:hover {
    background: white;
    transform: scale(1.2);
  }
`;

export const FullContainer = styled.div``;

export const NodeImage = styled.img`
  height: 80px;
  width: 80px;
  border-radius: 50%;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.3);
  border: 4px solid rgba(255, 255, 255, 0.3);
  transition: all 0.3s ease;
  object-fit: cover;

  &:hover {
    transform: scale(1.05);
    border-color: rgba(255, 255, 255, 0.6);
  }
`;

export const ContainerPerson = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
  width: 100%;
  padding: 0 15px;
  flex: 1;
  min-width: 0;
`;

export const Status = styled.div`
  color: rgba(255, 255, 255, 0.8);
  font-size: 12px;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

export const NamePerson = styled.div`
  font-weight: 700;
  font-size: 20px;
  line-height: 1.1;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
  margin-bottom: 4px;
  word-wrap: break-word;
  max-width: 100%;
  overflow-wrap: break-word;
  hyphens: auto;
`;

export const Options = styled.div`
  display: flex;
  justify-content: space-between;
`;

export const ContainerChild = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-start;
  padding: 0 25px;
  border-radius: 12px;
  gap: 30px;
  width: 100%;
  height: 100%;
`;

export const AgePerson = styled.div`
  font-weight: 400;
  font-size: 14px;
  line-height: 1.2;
  color: rgba(255, 255, 255, 0.9);
  background: rgba(255, 255, 255, 0.1);
  padding: 4px 12px;
  border-radius: 20px;
  backdrop-filter: blur(5px);
`;

export const HandleStyle = styled(Handle)`
  background-color: rgba(255, 255, 255, 0.8) !important;
  height: 12px !important;
  min-height: 12px !important;
  min-width: 12px !important;
  border-radius: 50% !important;
  border: 2px solid #667eea !important;
  transition: all 0.2s ease !important;

  &:hover {
    background-color: white !important;
    transform: scale(1.2) !important;
  }
`;

// Стили для кнопок добавления связей
export const AddButton = styled.button`
  position: absolute;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: none;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  font-size: 20px;
  font-weight: bold;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
  transition: all 0.3s ease;
  z-index: 10;
  border: 2px solid rgba(255, 255, 255, 0.2);

  &:hover {
    background: linear-gradient(135deg, #764ba2 0%, #667eea 100%);
    transform: scale(1.15) translateY(-2px);
    box-shadow: 0 8px 25px rgba(102, 126, 234, 0.6);
    border-color: rgba(255, 255, 255, 0.4);
  }

  &:active {
    transform: scale(0.95);
  }
`;

export const AddWifeButton = styled(AddButton)`
  right: -18px;
  top: 50%;
  transform: translateY(-50%);
`;

export const AddChildrenButton = styled(AddButton)`
  bottom: -18px;
  left: 50%;
  transform: translateX(-50%);
`;

export const ButtonTooltip = styled.div`
  position: absolute;
  background: linear-gradient(135deg, #2c3e50 0%, #34495e 100%);
  color: white;
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 12px;
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  transition: all 0.3s ease;
  z-index: 20;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.1);

  ${AddButton}:hover & {
    opacity: 1;
    transform: translateY(-5px);
  }
`;

// Стили для кнопки удаления
export const DeleteButton = styled.button`
  position: absolute;
  top: -18px;
  right: -18px;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  border: none;
  background: linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%);
  color: white;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 15px rgba(255, 107, 107, 0.4);
  transition: all 0.3s ease;
  z-index: 15;
  border: 2px solid rgba(255, 255, 255, 0.2);

  &:hover {
    background: linear-gradient(135deg, #ee5a52 0%, #ff6b6b 100%);
    transform: scale(1.15) translateY(-2px);
    box-shadow: 0 8px 25px rgba(255, 107, 107, 0.6);
    border-color: rgba(255, 255, 255, 0.4);
  }

  &:active {
    transform: scale(0.95);
  }
`;
