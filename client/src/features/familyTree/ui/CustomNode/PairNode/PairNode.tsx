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
import { useAuth } from "../../../../../shared/context/AuthContext";
import { AuthModal } from "../../../../../shared/ui/AuthModal/AuthModal";

export const PairNode = memo(({ data }: { data: any }) => {
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isRelationshipModalOpen, setIsRelationshipModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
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
  const { isAuthenticated, hasRole } = useAuth();

  const { members = [] } = data;
  const [firstMember, secondMember] = members;

  // Получаем правильные ID для членов пары
  const firstMemberId = firstMember?._id || firstMember?.id || "";
  const secondMemberId = secondMember?._id || secondMember?.id || "";

  // Проверяем, нужно ли показать значок с информацией о родителе для каждого члена пары
  const shouldShowParentIconForFirst =
    firstMember?.actual_parent_name &&
    firstMember?.actual_parent_name.trim() !== "";
  const shouldShowParentIconForSecond =
    secondMember?.actual_parent_name &&
    secondMember?.actual_parent_name.trim() !== "";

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

    if (!firstMemberId) {
      message.error("Ошибка: ID пользователя не найден");
      return;
    }
    // Используем первого члена пары для создания связи
    const member: FamilyMember = {
      id: parseInt(firstMemberId),
      name: firstMember.name,
      birthday: firstMember.birthday,
      date_of_death: firstMember.date_of_death || null,
      mother_id: firstMember.mother_id || null,
      father_id: firstMember.father_id || null,
      spouse_id: firstMember.spouse_id || null,
      is_divorced: firstMember.is_divorced || false,
      photo_url: firstMember.photo_url || null,
      // Новые поля для детей
      lives_with_parents: firstMember.lives_with_parents !== false,
      actual_parent_id: firstMember.actual_parent_id || null,
      actual_parent_name: firstMember.actual_parent_name || null,
      actual_parent_info: firstMember.actual_parent_info || null,
    };
    setSelectedMember(member);
    setRelationshipType("child");
    setIsRelationshipModalOpen(true);
  };

  // Обработчик для кнопки удаления
  const handleDeleteClick = (e: React.MouseEvent, member: FamilyMember) => {
    e.stopPropagation(); // Предотвращаем открытие модального окна

    if (!isAuthenticated) {
      setIsAuthModalOpen(true);
      return;
    }

    if (!hasRole("editor")) {
      alert("У вас нет прав для удаления. Требуется роль editor или выше.");
      return;
    }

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

      // Обновляем дерево после удаления
      if (data.onRelationshipSuccess) {
        data.onRelationshipSuccess();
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
    if (data.onRelationshipSuccess) {
      data.onRelationshipSuccess();
    }
  };

  const handleAuthSuccess = () => {
    setIsAuthModalOpen(false);
  };

  return (
    <NodeContainer>
      <Node onClick={() => handleMemberClick(firstMemberId)}>
        <HandleStyle type="target" position={Position.Top} />
        <FullContainer>
          <ContainerChild>
            {firstMember.photo_url ? (
              <NodeImage
                src={firstMember.photo_url}
                alt={firstMember.name}
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = "none";
                }}
              />
            ) : (
              <div
                style={{
                  width: "85px",
                  height: "85px",
                  borderRadius: "50%",
                  background:
                    "linear-gradient(135deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0.1) 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  border: "4px solid rgba(255, 255, 255, 0.4)",
                  fontSize: "26px",
                  color: "rgba(255, 255, 255, 0.8)",
                  fontWeight: "bold",
                }}
              >
                {firstMember.name.charAt(0).toUpperCase()}
              </div>
            )}
            <ContainerPerson>
              <NamePerson>
                {firstMember.name
                  .split(" ")
                  .map((part: string, index: number) => (
                    <div
                      key={index}
                      style={{
                        lineHeight: "1.0",
                        marginBottom:
                          index < firstMember.name.split(" ").length - 1
                            ? "2px"
                            : "0",
                        fontSize: index === 0 ? "18px" : "16px",
                        fontWeight: index === 0 ? "700" : "600",
                      }}
                    >
                      {part}
                    </div>
                  ))}
              </NamePerson>
              <AgePerson>{formatBirthday(firstMember.birthday)}</AgePerson>
              {firstMember.date_of_death && (
                <AgePerson>
                  {formatBirthday(firstMember.date_of_death)}
                </AgePerson>
              )}
            </ContainerPerson>
          </ContainerChild>
          <ContainerChild>
            {secondMember.photo_url ? (
              <NodeImage
                src={secondMember.photo_url}
                alt={secondMember.name}
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = "none";
                }}
              />
            ) : (
              <div
                style={{
                  width: "85px",
                  height: "85px",
                  borderRadius: "50%",
                  background:
                    "linear-gradient(135deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0.1) 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  border: "4px solid rgba(255, 255, 255, 0.4)",
                  fontSize: "26px",
                  color: "rgba(255, 255, 255, 0.8)",
                  fontWeight: "bold",
                }}
              >
                {secondMember.name.charAt(0).toUpperCase()}
              </div>
            )}
            <ContainerPerson>
              <NamePerson>
                {secondMember.name
                  .split(" ")
                  .map((part: string, index: number) => (
                    <div
                      key={index}
                      style={{
                        lineHeight: "1.0",
                        marginBottom:
                          index < secondMember.name.split(" ").length - 1
                            ? "2px"
                            : "0",
                        fontSize: index === 0 ? "18px" : "16px",
                        fontWeight: index === 0 ? "700" : "600",
                      }}
                    >
                      {part}
                    </div>
                  ))}
              </NamePerson>
              <AgePerson>{formatBirthday(secondMember.birthday)}</AgePerson>
              {secondMember.date_of_death && (
                <AgePerson>
                  {formatBirthday(secondMember.date_of_death)}
                </AgePerson>
              )}
            </ContainerPerson>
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

        {/* Кнопка удаления (сверху справа) - только для авторизованных пользователей с правами editor */}
        {isAuthenticated && hasRole("editor") && (
          <DeleteButton
            onClick={(e) =>
              handleDeleteClick(e, {
                id: parseInt(firstMemberId),
                name: firstMember.name,
                birthday: firstMember.birthday,
                date_of_death: firstMember.date_of_death || null,
                mother_id: firstMember.mother_id || null,
                father_id: firstMember.father_id || null,
                spouse_id: firstMember.spouse_id || null,
                is_divorced: firstMember.is_divorced || false,
                photo_url: firstMember.photo_url || null,
              })
            }
            title="Удалить"
          >
            ×
          </DeleteButton>
        )}

        {/* Кнопка добавления детей (снизу) - только для авторизованных пользователей с правами editor */}
        {isAuthenticated && hasRole("editor") && (
          <AddChildrenButton onClick={handleAddChildren} title="Добавить детей">
            +<ButtonTooltip>Добавить детей</ButtonTooltip>
          </AddChildrenButton>
        )}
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
        />
      )}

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
