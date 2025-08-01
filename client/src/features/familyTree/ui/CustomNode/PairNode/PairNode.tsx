import { memo, useState } from "react";
import { Position } from "@xyflow/react";
import { Modal, Button, message } from "antd";
import {
  AgePerson,
  ContainerChild,
  FullContainer,
  HandleStyle,
  NamePerson,
  Node,
  NodeContainer,
  NodeImage,
  PairContinerForImageStyle,
  PairContinerForInfoUserStyle,
  AddWifeButton,
  AddChildrenButton,
  ButtonTooltip,
  DeleteButton,
} from "./PairNode.styled";
import { PersonalInfoModal } from "../../../../userManagement/ui/PersonalInfoModal/PersonalInfoModal";
import { AddRelationshipModal } from "../../AddRelationshipModal/AddRelationshipModal";
import { deleteFamilyMember } from "../../../../../shared/api/relationshipApi";
import { formatBirthday } from "../../../../../shared/utils/dateUtils";
import { FamilyMember } from "../../../../../shared/types/member";
import { ParentInfoIcon } from "../../../../../shared/ui/ParentInfoIcon/ParentInfoIcon";

export const PairNode = memo(({ data }: { data: any }) => {
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isRelationshipModalOpen, setIsRelationshipModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [relationshipType, setRelationshipType] = useState<"spouse" | "child">(
    "spouse"
  );
  const [selectedMember, setSelectedMember] = useState<FamilyMember | null>(
    null
  );
  const [isDeleting, setIsDeleting] = useState(false);
  const [memberToDelete, setMemberToDelete] = useState<FamilyMember | null>(
    null
  );

  const { members = [] } = data;
  const [firstMember, secondMember] = members;

  // Получаем правильные ID для членов пары
  const firstMemberId = firstMember?._id || firstMember?.id || "";
  const secondMemberId = secondMember?._id || secondMember?.id || "";

  // Проверяем, нужно ли показать значок с информацией о родителе для каждого члена пары
  const shouldShowParentIconForFirst =
    firstMember?.lives_with_parents === false &&
    firstMember?.actual_parent_name;
  const shouldShowParentIconForSecond =
    secondMember?.lives_with_parents === false &&
    secondMember?.actual_parent_name;

  const handleMemberClick = (memberId: string) => {
    if (!memberId) {
      message.error("Ошибка: ID пользователя не найден");
      return;
    }
    setSelectedMemberId(memberId);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedMemberId(null);
  };

  const handleAddChildren = (e: React.MouseEvent) => {
    e.stopPropagation(); // Предотвращаем открытие модального окна
    if (!firstMemberId) {
      message.error("Ошибка: ID пользователя не найден");
      return;
    }
    // Используем первого члена пары для создания связи
    const member: FamilyMember = {
      _id: firstMemberId,
      name: firstMember.name,
      birthday: firstMember.birthday,
      dateOfDeath: firstMember.dateOfDeath || null,
      mother: firstMember.mother || null,
      father: firstMember.father || null,
      spouseId: firstMember.spouseId || null,
      isDivorced: firstMember.isDivorced || false,
      photoUrl: firstMember.photoUrl || null,
      // Новые поля для детей (приоритет snake_case с сервера)
      livesWithParents: firstMember.lives_with_parents !== false,
      actualParentId: firstMember.actual_parent_id || null,
      actualParentName: firstMember.actual_parent_name || null,
      actualParentInfo: firstMember.actual_parent_info || null,
    };
    setSelectedMember(member);
    setRelationshipType("child");
    setIsRelationshipModalOpen(true);
  };

  // Обработчик для кнопки удаления
  const handleDeleteClick = (e: React.MouseEvent, member: FamilyMember) => {
    e.stopPropagation(); // Предотвращаем открытие модального окна
    if (!member._id) {
      message.error("Ошибка: ID пользователя не найден");
      return;
    }
    setMemberToDelete(member);
    setIsDeleteModalOpen(true);
  };

  // Обработчик подтверждения удаления
  const handleConfirmDelete = async () => {
    if (!memberToDelete?._id) {
      message.error("Ошибка: ID пользователя не найден");
      return;
    }

    setIsDeleting(true);
    try {
      await deleteFamilyMember(memberToDelete._id);
      message.success("Член семьи успешно удален!");
      setIsDeleteModalOpen(false);
      setMemberToDelete(null);

      // Обновляем дерево после удаления
      // Здесь можно добавить логику обновления дерева
    } catch (error) {
      console.error("Ошибка при удалении:", error);
      message.error("Произошла ошибка при удалении");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleRelationshipSuccess = () => {
    // Вызываем функцию обновления дерева
    if (data.onRelationshipSuccess) {
      data.onRelationshipSuccess();
    }
  };

  return (
    <NodeContainer>
      <Node>
        <HandleStyle type="target" position={Position.Top} />
        <FullContainer>
          <ContainerChild>
            <PairContinerForImageStyle>
              <NodeImage
                src={firstMember.photoUrl}
                alt=""
                onClick={() =>
                  firstMemberId && handleMemberClick(firstMemberId)
                }
                style={{ cursor: "pointer" }}
              />
              <NodeImage
                src={secondMember.photoUrl}
                alt=""
                onClick={() =>
                  secondMemberId && handleMemberClick(secondMemberId)
                }
                style={{ cursor: "pointer" }}
              />
            </PairContinerForImageStyle>
            <PairContinerForInfoUserStyle>
              <div
                onClick={() =>
                  firstMemberId && handleMemberClick(firstMemberId)
                }
                style={{ cursor: "pointer" }}
              >
                <NamePerson style={{ color: "red" }}>
                  {firstMember?.name}
                </NamePerson>
                <AgePerson>{formatBirthday(firstMember?.birthday)}</AgePerson>
              </div>
              <div
                onClick={() =>
                  secondMemberId && handleMemberClick(secondMemberId)
                }
                style={{ cursor: "pointer" }}
              >
                <NamePerson>{secondMember?.name}</NamePerson>
                <AgePerson>{formatBirthday(secondMember?.birthday)}</AgePerson>
              </div>
            </PairContinerForInfoUserStyle>
          </ContainerChild>
        </FullContainer>
        <HandleStyle type="source" position={Position.Bottom} />

        {/* Значок с информацией о родителе для первого члена пары */}
        {shouldShowParentIconForFirst && (
          <ParentInfoIcon
            actualParentName={firstMember.actual_parent_name!}
            actualParentInfo={firstMember.actual_parent_info || undefined}
            position="top-left"
          />
        )}

        {/* Значок с информацией о родителе для второго члена пары */}
        {shouldShowParentIconForSecond && (
          <ParentInfoIcon
            actualParentName={secondMember.actual_parent_name!}
            actualParentInfo={secondMember.actual_parent_info || undefined}
            position="top-right"
          />
        )}

        {/* Кнопка удаления (сверху справа) */}
        <DeleteButton
          onClick={(e) =>
            handleDeleteClick(e, {
              _id: firstMemberId,
              name: firstMember.name,
              birthday: firstMember.birthday,
              dateOfDeath: firstMember.dateOfDeath || null,
              mother: firstMember.mother || null,
              father: firstMember.father || null,
              spouseId: firstMember.spouseId || null,
              isDivorced: firstMember.isDivorced || false,
              photoUrl: firstMember.photoUrl || null,
            })
          }
          title="Удалить"
        >
          ×
        </DeleteButton>

        {/* Кнопка добавления детей (снизу) */}
        <AddChildrenButton onClick={handleAddChildren} title="Добавить детей">
          +<ButtonTooltip>Добавить детей</ButtonTooltip>
        </AddChildrenButton>
      </Node>

      {selectedMemberId && (
        <PersonalInfoModal
          visible={isModalOpen}
          onClose={handleCloseModal}
          userId={selectedMemberId}
        />
      )}

      {selectedMember && (
        <AddRelationshipModal
          visible={isRelationshipModalOpen}
          onClose={() => setIsRelationshipModalOpen(false)}
          member={selectedMember}
          relationshipType={relationshipType}
          onSuccess={handleRelationshipSuccess}
          isFormerSpouse={false} // Если пара сформирована, то это бывший супруг
          isForPair={false} // Передаем информацию о том, что это для пары
        />
      )}

      {/* Модальное окно подтверждения удаления */}
      <Modal
        title="Подтверждение удаления"
        open={isDeleteModalOpen}
        onCancel={() => {
          setIsDeleteModalOpen(false);
          setMemberToDelete(null);
        }}
        footer={[
          <Button
            key="cancel"
            onClick={() => {
              setIsDeleteModalOpen(false);
              setMemberToDelete(null);
            }}
          >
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
          Вы уверены, что хотите удалить <strong>{memberToDelete?.name}</strong>
          ?
        </p>
        <p style={{ color: "#ff4d4f", fontSize: "14px" }}>
          ⚠️ Это действие нельзя отменить. Все связи с этим членом семьи также
          будут удалены.
        </p>
      </Modal>
    </NodeContainer>
  );
});
