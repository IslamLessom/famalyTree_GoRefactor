import { memo, useState } from "react";
import { Position } from "@xyflow/react";
import { Modal, Button, message } from "antd";
import {
  AgePerson,
  ContainerChild,
  ContainerPerson,
  FullContainer,
  HandleStyle,
  NamePerson,
  Node,
  NodeContainer,
  NodeImage,
  AddWifeButton,
  AddChildrenButton,
  ButtonTooltip,
  DeleteButton,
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
  const [relationshipType, setRelationshipType] = useState<"spouse" | "child">(
    "spouse"
  );
  const [isDeleting, setIsDeleting] = useState(false);
  const { member, onRelationshipSuccess } = data;

  // Получаем правильный ID (может быть _id или id)
  const memberId = member._id || member.id || "";

  // Определяем статус супруга
  const hasSpouse = member.spouseId && member.spouseId !== null;
  const isDivorced = member.isDivorced || false;
  const spouseButtonText =
    hasSpouse && !isDivorced ? "Добавить бывшую жену" : "Добавить мужа";
  const spouseButtonTitle =
    hasSpouse && !isDivorced ? "Добавить бывшую жену" : "Добавить мужа";

  const formattedBirthday = formatBirthday(member.birthday);
  const formattedDateOfDeath = formatDateOfDeath(member.dateOfDeath || null);

  // Преобразуем Member в FamilyMember для модального окна
  const familyMember: FamilyMember = {
    _id: memberId,
    name: member.name,
    birthday:
      typeof member.birthday === "string"
        ? member.birthday
        : member.birthday.toISOString(),
    dateOfDeath: member.dateOfDeath
      ? typeof member.dateOfDeath === "string"
        ? member.dateOfDeath
        : member.dateOfDeath.toISOString()
      : null,
    mother: member.mother || null,
    father: member.father || null,
    spouseId: member.spouseId || null,
    isDivorced: member.isDivorced || false,
    photoUrl: member.photoUrl || null,
    // Новые поля для детей (приоритет snake_case с сервера)
    livesWithParents: member.lives_with_parents !== false,
    actualParentId: member.actual_parent_id || null,
    actualParentName: member.actual_parent_name || null,
    actualParentInfo: member.actual_parent_info || null,
  };

  // Проверяем, нужно ли показать значок с информацией о родителе
  // Приоритет snake_case полей с сервера
  const shouldShowParentIcon =
    member.lives_with_parents === false && member.actual_parent_name;

  // Обработчики для кнопок добавления связей
  const handleAddWife = (e: React.MouseEvent) => {
    e.stopPropagation(); // Предотвращаем открытие модального окна
    setRelationshipType("spouse");
    setIsRelationshipModalOpen(true);
  };

  const handleAddChildren = (e: React.MouseEvent) => {
    e.stopPropagation(); // Предотвращаем открытие модального окна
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

  return (
    <NodeContainer>
      <div onClick={() => setIsModalOpen(true)} style={{ cursor: "pointer" }}>
        <Node>
          <HandleStyle type="target" position={Position.Top} />
          <FullContainer>
            <ContainerChild>
              {member.photo_url && (
                <NodeImage src={member.photo_url} alt={member.name} />
              )}
              <ContainerPerson>
                <NamePerson>{member.name}</NamePerson>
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

          {/* Кнопка удаления (сверху справа) */}
          <DeleteButton onClick={handleDeleteClick} title="Удалить">
            ×
          </DeleteButton>

          {/* Кнопка добавления жены (справа) */}
          <AddWifeButton onClick={handleAddWife} title={spouseButtonTitle}>
            +<ButtonTooltip>{spouseButtonText}</ButtonTooltip>
          </AddWifeButton>

          {/* Кнопка добавления детей (снизу) */}
          <AddChildrenButton onClick={handleAddChildren} title="Добавить детей">
            +<ButtonTooltip>Добавить детей</ButtonTooltip>
          </AddChildrenButton>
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
