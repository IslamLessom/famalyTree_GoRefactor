import React from "react";
import { Modal as AntModal } from "antd";

interface ModalProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  width?: number;
  footer?: React.ReactNode;
  destroyOnClose?: boolean;
}

export const Modal: React.FC<ModalProps> = ({
  visible,
  onClose,
  title,
  children,
  width = 520,
  footer,
  destroyOnClose = true,
}) => {
  return (
    <AntModal
      title={title}
      open={visible}
      onCancel={onClose}
      width={width}
      footer={footer}
      destroyOnClose={destroyOnClose}
    >
      {children}
    </AntModal>
  );
};

export default Modal;
