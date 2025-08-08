import { Handle } from "@xyflow/react";
import styled from "styled-components";

export const NodeContainer = styled.div`
  display: flex;
  gap: 10px;
  flex-direction: column-reverse;
  position: relative;
`;

export const Node = styled.div`
  border-radius: 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  box-shadow: 0 15px 35px rgba(0, 0, 0, 0.25), 0 6px 15px rgba(0, 0, 0, 0.15);
  height: 260px;
  width: 500px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  transition: all 0.3s ease;
  border: 3px solid rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(15px);

  &:hover {
    transform: translateY(-8px);
    box-shadow: 0 25px 50px rgba(0, 0, 0, 0.35), 0 12px 25px rgba(0, 0, 0, 0.25);
    border-color: rgba(255, 255, 255, 0.4);
  }

  .react-flow__handle {
    background: rgba(255, 255, 255, 0.9);
    width: 14px;
    height: 14px;
    border-radius: 50%;
    border: 3px solid #667eea;
    transition: all 0.2s ease;
  }

  .react-flow__handle:hover {
    background: white;
    transform: scale(1.3);
  }
`;

export const FullContainer = styled.div`
  display: flex;
  width: 100%;
  height: 100%;
  padding: 30px;
  gap: 25px;
  justify-content: space-between;
`;

export const NodeImage = styled.img`
  height: 85px;
  width: 85px;
  border-radius: 50%;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.4);
  border: 4px solid rgba(255, 255, 255, 0.4);
  transition: all 0.3s ease;
  object-fit: cover;

  &:hover {
    transform: scale(1.08);
    border-color: rgba(255, 255, 255, 0.7);
  }
`;

export const ContainerPerson = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
  width: 100%;
  padding: 0 20px;
  flex: 1;
  min-width: 0;
`;

export const Status = styled.div`
  color: rgba(255, 255, 255, 0.85);
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.8px;
`;

export const NamePerson = styled.div`
  font-weight: 700;
  font-size: 18px;
  line-height: 1.1;
  text-shadow: 0 3px 6px rgba(0, 0, 0, 0.4);
  margin-bottom: 6px;
  word-wrap: break-word;
  max-width: 100%;
  overflow-wrap: break-word;
  hyphens: auto;
`;

export const Options = styled.div`
  display: flex;
  justify-content: space-between;
`;

export const AgePerson = styled.div`
  font-weight: 400;
  font-size: 13px;
  line-height: 1.2;
  color: rgba(255, 255, 255, 0.95);
  background: rgba(255, 255, 255, 0.15);
  padding: 6px 14px;
  border-radius: 25px;
  backdrop-filter: blur(8px);
  border: 1px solid rgba(255, 255, 255, 0.2);
`;

export const HandleStyle = styled(Handle)`
  background-color: rgba(255, 255, 255, 0.9) !important;
  height: 14px !important;
  min-height: 14px !important;
  min-width: 14px !important;
  border-radius: 50% !important;
  border: 3px solid #667eea !important;
  transition: all 0.2s ease !important;

  &:hover {
    background-color: white !important;
    transform: scale(1.3) !important;
  }
`;

export const ContainerChild = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-around;
  border-radius: 15px;
  gap: 20px;
  width: 100%;
  padding: 0 10px;
`;

export const PairContinerForImageStyle = styled.div`
  display: flex;
  flex-direction: column;
  gap: 15px;
  align-items: center;
`;

export const PairContinerForInfoUserStyle = styled.div`
  display: flex;
  flex-direction: column;
  gap: 35px;
  width: 100%;
`;

// Стили для кнопок добавления связей
export const AddButton = styled.button`
  position: absolute;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: none;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  font-size: 22px;
  font-weight: bold;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.5);
  transition: all 0.3s ease;
  z-index: 10;
  border: 3px solid rgba(255, 255, 255, 0.25);

  &:hover {
    background: linear-gradient(135deg, #764ba2 0%, #667eea 100%);
    transform: scale(1.2) translateY(-3px);
    box-shadow: 0 12px 30px rgba(102, 126, 234, 0.7);
    border-color: rgba(255, 255, 255, 0.5);
  }

  &:active {
    transform: scale(0.95);
  }
`;

export const AddWifeButton = styled(AddButton)`
  right: -20px;
  top: 50%;
  transform: translateY(-50%);
`;

export const AddChildrenButton = styled(AddButton)`
  bottom: -20px;
  left: 50%;
  transform: translateX(-50%);
`;

export const ButtonTooltip = styled.div`
  position: absolute;
  background: linear-gradient(135deg, #2c3e50 0%, #34495e 100%);
  color: white;
  padding: 10px 15px;
  border-radius: 10px;
  font-size: 13px;
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  transition: all 0.3s ease;
  z-index: 20;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.4);
  border: 2px solid rgba(255, 255, 255, 0.15);

  ${AddButton}:hover & {
    opacity: 1;
    transform: translateY(-8px);
  }
`;

// Стили для кнопки удаления
export const DeleteButton = styled.button`
  position: absolute;
  top: -20px;
  right: -20px;
  width: 35px;
  height: 35px;
  border-radius: 50%;
  border: none;
  background: linear-gradient(135deg, #ff6b6b 0%, #ee5a52 100%);
  color: white;
  font-size: 18px;
  font-weight: bold;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 6px 20px rgba(255, 107, 107, 0.5);
  transition: all 0.3s ease;
  z-index: 15;
  border: 3px solid rgba(255, 255, 255, 0.25);

  &:hover {
    background: linear-gradient(135deg, #ee5a52 0%, #ff6b6b 100%);
    transform: scale(1.2) translateY(-3px);
    box-shadow: 0 12px 30px rgba(255, 107, 107, 0.7);
    border-color: rgba(255, 255, 255, 0.5);
  }

  &:active {
    transform: scale(0.95);
  }
`;
