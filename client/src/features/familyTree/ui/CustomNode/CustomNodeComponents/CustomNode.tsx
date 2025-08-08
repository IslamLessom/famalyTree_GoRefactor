import React, { memo, useState } from "react";
import { Handle, Position } from "@xyflow/react";
import { Button, Modal, message } from "antd";
import {
  NodeContainer,
  Node,
  FullContainer,
  ContainerChild,
  NodeImage,
  ContainerPerson,
  NamePerson,
  AgePerson,
  DeleteButton,
  AddWifeButton,
  AddChildrenButton,
  ButtonTooltip,
  HandleStyle,
} from "./CustomNode.styled";
import { PersonalInfoModal } from "../../../../userManagement/ui/PersonalInfoModal/PersonalInfoModal";
import { AddRelationshipModal } from "../../AddRelationshipModal/AddRelationshipModal";
import { deleteFamilyMember } from "../../../../../shared/api/relationshipApi";
import {
  formatBirthday,
  formatDateOfDeath,
} from "../../../../../shared/utils/dateUtils";
import { Member, FamilyMember } from "../../../../../shared/types/member";
import { ParentInfoIcon } from "../../../../../shared/ui/ParentInfoIcon/ParentInfoIcon";
import { useAuth } from "../../../../../shared/context/AuthContext";
import { AuthModal } from "../../../../../shared/ui/AuthModal/AuthModal";

// Интерфейс для пропсов CustomNode
interface CustomNodeProps {
  data: {
    member: Member;
    onRelationshipSuccess?: () => void;
  };
}

// Компонент CustomNode
export const CustomNode = memo(({ data }: CustomNodeProps) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isRelationshipModalOpen, setIsRelationshipModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [relationshipType, setRelationshipType] = useState<"spouse" | "child">(
    "spouse"
  );
  const [isDeleting, setIsDeleting] = useState(false);
  const { member, onRelationshipSuccess } = data;
  const { isAuthenticated, hasRole } = useAuth();

  // Получаем правильный ID (может быть _id или id)
  const memberId = member._id || (member.id ? member.id.toString() : "");

  // Определяем статус супруга
  const hasSpouse = member.spouse_id && member.spouse_id !== null;
  const isDivorced = member.is_divorced || false;
  const spouseButtonText =
    hasSpouse && !isDivorced ? "Добавить бывшую жену" : "Добавить мужа";
  const spouseButtonTitle =
    hasSpouse && !isDivorced ? "Добавить бывшую жену" : "Добавить мужа";

  const formattedBirthday = formatBirthday(member.birthday);
  const formattedDateOfDeath = formatDateOfDeath(member.date_of_death || null);

  // Преобразуем Member в FamilyMember для модального окна
  const familyMember: FamilyMember = {
    _id: memberId,
    name: member.name,
    birthday: member.birthday,
    date_of_death: member.date_of_death || null,
    mother_id: member.mother_id || null,
    father_id: member.father_id || null,
    spouse_id: member.spouse_id || null,
    is_divorced: member.is_divorced || false,
    photo_url: member.photo_url || null,
    // Новые поля для детей (приоритет snake_case с сервера)
    lives_with_parents: member.lives_with_parents !== false,
    actual_parent_id: member.actual_parent_id || null,
    actual_parent_name: member.actual_parent_name || null,
    actual_parent_info: member.actual_parent_info || null,
  };

  // Проверяем, нужно ли показать значок с информацией о родителе
  // Показываем значок если есть информация о настоящем родителе
  const shouldShowParentIcon =
    member.actual_parent_name && member.actual_parent_name.trim() !== "";

  // Обработчики для кнопок добавления связей
  const handleAddWife = (e: React.MouseEvent) => {
    e.stopPropagation(); // Предотвращаем открытие модального окна

    if (!isAuthenticated) {
      setIsAuthModalOpen(true);
      return;
    }

    if (!hasRole("editor")) {
      alert(
        "У вас нет прав для добавления связей. Требуется роль editor или выше."
      );
      return;
    }

    setRelationshipType("spouse");
    setIsRelationshipModalOpen(true);
  };

  const handleAddChildren = (e: React.MouseEvent) => {
    e.stopPropagation(); // Предотвращаем открытие модального окна

    if (!isAuthenticated) {
      setIsAuthModalOpen(true);
      return;
    }

    if (!hasRole("editor")) {
      alert(
        "У вас нет прав для добавления связей. Требуется роль editor или выше."
      );
      return;
    }

    setRelationshipType("child");
    setIsRelationshipModalOpen(true);
  };

  // Обработчик для кнопки удаления
  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // Предотвращаем открытие модального окна
    if (!memberId) {
      message.error("Ошибка: ID пользователя не найден");
      return;
    }
    setIsDeleteModalOpen(true);
  };

  // Обработчик подтверждения удаления
  const handleConfirmDelete = async () => {
    if (!memberId) {
      message.error("Ошибка: ID пользователя не найден");
      return;
    }

    setIsDeleting(true);
    try {
      await deleteFamilyMember(memberId);
      message.success("Член семьи успешно удален!");
      setIsDeleteModalOpen(false);

      // Обновляем дерево после удаления
      if (onRelationshipSuccess) {
        onRelationshipSuccess();
      }
    } catch (error) {
      console.error("Ошибка при удалении:", error);
      message.error("Произошла ошибка при удалении");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleRelationshipSuccess = () => {
    // Вызываем функцию обновления дерева
    if (onRelationshipSuccess) {
      onRelationshipSuccess();
    }
  };

  const handleAuthSuccess = () => {
    setIsAuthModalOpen(false);
  };

  return (
    <NodeContainer>
      <div onClick={() => setIsModalOpen(true)} style={{ cursor: "pointer" }}>
        <Node>
          <HandleStyle type="target" position={Position.Top} />
          <FullContainer>
            <ContainerChild>
              {member.photo_url ? (
                <NodeImage
                  src={member.photo_url}
                  alt={member.name}
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = "none";
                  }}
                />
              ) : (
                <div
                  style={{
                    width: "80px",
                    height: "80px",
                    borderRadius: "50%",
                    background:
                      "linear-gradient(135deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0.1) 100%)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    border: "4px solid rgba(255, 255, 255, 0.3)",
                    fontSize: "24px",
                    color: "rgba(255, 255, 255, 0.8)",
                    fontWeight: "bold",
                  }}
                >
                  {member.name.charAt(0).toUpperCase()}
                </div>
              )}
              <ContainerPerson>
                <NamePerson>
                  {member.name.split(" ").map((part: string, index: number) => (
                    <div
                      key={index}
                      style={{
                        lineHeight: "1.0",
                        marginBottom:
                          index < member.name.split(" ").length - 1
                            ? "2px"
                            : "0",
                        fontSize: index === 0 ? "20px" : "18px",
                        fontWeight: index === 0 ? "700" : "600",
                      }}
                    >
                      {part}
                    </div>
                  ))}
                </NamePerson>
                <AgePerson>{formattedBirthday}</AgePerson>
                {formattedDateOfDeath && (
                  <AgePerson>{formattedDateOfDeath}</AgePerson>
                )}
              </ContainerPerson>
            </ContainerChild>
          </FullContainer>
          <HandleStyle type="source" position={Position.Bottom} />

          {/* Значок с информацией о родителе (если ребенок не живет с родителями) */}
          {shouldShowParentIcon && (
            <ParentInfoIcon
              actualParentName={member.actual_parent_name!}
              actualParentInfo={member.actual_parent_info || undefined}
              position="top-left"
            />
          )}

          {/* Кнопка удаления (сверху справа) - только для авторизованных пользователей с правами editor */}
          {isAuthenticated && hasRole("editor") && (
            <DeleteButton onClick={handleDeleteClick} title="Удалить">
              ×
            </DeleteButton>
          )}

          {/* Кнопка добавления жены (справа) - только для авторизованных пользователей с правами editor */}
          {isAuthenticated && hasRole("editor") && (
            <AddWifeButton onClick={handleAddWife} title={spouseButtonTitle}>
              +<ButtonTooltip>{spouseButtonText}</ButtonTooltip>
            </AddWifeButton>
          )}

          {/* Кнопка добавления детей (снизу) - только для авторизованных пользователей с правами editor */}
          {isAuthenticated && hasRole("editor") && (
            <AddChildrenButton
              onClick={handleAddChildren}
              title="Добавить детей"
            >
              +<ButtonTooltip>Добавить детей</ButtonTooltip>
            </AddChildrenButton>
          )}
        </Node>
      </div>

      <PersonalInfoModal
        visible={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        userId={memberId}
      />

      <AddRelationshipModal
        visible={isRelationshipModalOpen}
        onClose={() => setIsRelationshipModalOpen(false)}
        member={familyMember}
        relationshipType={relationshipType}
        onSuccess={handleRelationshipSuccess}
        isFormerSpouse={Boolean(hasSpouse && !isDivorced)} // Явно конвертируем в boolean
      />

      {/* Модальное окно авторизации */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onSuccess={handleAuthSuccess}
      />

      {/* Модальное окно подтверждения удаления */}
      <Modal
        title="Подтверждение удаления"
        open={isDeleteModalOpen}
        onCancel={() => setIsDeleteModalOpen(false)}
        footer={[
          <Button key="cancel" onClick={() => setIsDeleteModalOpen(false)}>
            Отмена
          </Button>,
          <Button
            key="delete"
            type="primary"
            danger
            loading={isDeleting}
            onClick={handleConfirmDelete}
          >
            Удалить
          </Button>,
        ]}
      >
        <p>
          Вы уверены, что хотите удалить <strong>{member.name}</strong>?
        </p>
        <p style={{ color: "#ff4d4f", fontSize: "14px" }}>
          ⚠️ Это действие нельзя отменить. Все связи с этим членом семьи также
          будут удалены.
        </p>
      </Modal>
    </NodeContainer>
  );
});
