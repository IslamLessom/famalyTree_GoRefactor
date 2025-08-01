import { Handle } from "@xyflow/react";
import styled from "styled-components";

export const NodeContainer = styled.div`
  display: flex;
  gap: 10px;
  flex-direction: column-reverse;
  position: relative;
`;

export const Node = styled.div`
  border-radius: 5px;
  background: #ffffff;
  color: black;
  box-shadow: 1px 1px 1px 1px #00000042;
  height: 200px;
  width: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;

  .react-flow__handle {
    background: ${(props) => props.theme.primary};
    width: 8px;
    height: 10px;
    border-radius: 3px;
  }
`;
export const FullContainer = styled.div``;

export const NodeImage = styled.img`
  height: 70px;
  width: 70px;
  border-radius: 100%;
  box-shadow: 1px 1px 1px 1px #00000042;
`;

export const ContainerPerson = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;

  gap: 0px;
  width: 100%;
`;

export const Status = styled.div`
  color: #6b7280;
`;

export const NamePerson = styled.div`
  font-weight: 700;
  font-size: 26px;
  line-height: 1.75rem;
`;

export const Options = styled.div`
  display: flex;
  justify-content: space-between;
`;

export const AgePerson = styled.div`
  font-weight: 200;
  font-size: 15px;
  line-height: 1rem;
`;
export const HandleStyle = styled(Handle)`
  background-color: #a8a29d !important;
  height: 0px !important;
  min-height: 0 !important;
  min-width: 0 !important;
`;
export const ContainerChild = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-around;
  border-radius: 10px;
  gap: 20px;
`;
export const PairContinerForImageStyle = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
`;
export const PairContinerForInfoUserStyle = styled.div`
  display: flex;
  flex-direction: column;
  gap: 30px;
`;

// Стили для кнопок добавления связей
export const AddButton = styled.button`
  position: absolute;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  border: none;
  background-color: #1890ff;
  color: white;
  font-size: 18px;
  font-weight: bold;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  transition: all 0.2s ease;
  z-index: 10;

  &:hover {
    background-color: #40a9ff;
    transform: scale(1.1);
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
  }

  &:active {
    transform: scale(0.95);
  }
`;

export const AddWifeButton = styled(AddButton)`
  right: -15px;
  top: 50%;
  transform: translateY(-50%);
`;

export const AddChildrenButton = styled(AddButton)`
  bottom: -15px;
  left: 50%;
  transform: translateX(-50%);
`;

export const ButtonTooltip = styled.div`
  position: absolute;
  background-color: rgba(0, 0, 0, 0.8);
  color: white;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  white-space: nowrap;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.2s ease;
  z-index: 20;

  ${AddButton}:hover & {
    opacity: 1;
  }
`;

// Стили для кнопки удаления
export const DeleteButton = styled.button`
  position: absolute;
  top: -15px;
  right: -15px;
  width: 25px;
  height: 25px;
  border-radius: 50%;
  border: none;
  background-color: #ff4d4f;
  color: white;
  font-size: 14px;
  font-weight: bold;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
  transition: all 0.2s ease;
  z-index: 15;

  &:hover {
    background-color: #ff7875;
    transform: scale(1.1);
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
  }

  &:active {
    transform: scale(0.95);
  }
`;
