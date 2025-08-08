import { useCallback, useEffect, useState } from "react";
import {
  ReactFlow,
  Controls,
  applyNodeChanges,
  NodeChange,
  useNodesState,
  useEdgesState,
  Node,
} from "@xyflow/react";
import { CustomNode } from "../../features/familyTree/ui/CustomNode/CustomNodeComponents/CustomNode";
import FloatingEdge from "../../features/familyTree/ui/CustomEdge/FloatingEdge";
import HorizontalEdge from "../../features/familyTree/ui/CustomEdge/HorizontalEdge";
import { getFamilyNodes } from "./FamilyDataMapper";
import { PairNode } from "../../features/familyTree/ui/CustomNode/PairNode/PairNode";
import DownloadButton from "../../widgets/Dowload/Dowload";
import Legends from "../../shared/ui/Legends/Legends";
import { Button } from "../../shared/ui/Button/Button";
import { Modal } from "../../shared/ui/Modal/Modal";
import { FamilyMember } from "../../shared/types/member";
import AddUserForm from "../../shared/ui/AddUserForm/AddUserForm";
import { useAuth } from "../../shared/context/AuthContext";
import { AuthModal } from "../../shared/ui/AuthModal/AuthModal";
import { apiClient } from "../../shared/api/apiClient";

const nodeTypes = {
  pairNode: PairNode,
  defaultCustom: CustomNode,
};
const edgeTypes = {
  floating: FloatingEdge,
  horizontal: HorizontalEdge,
};

export const Flow = () => {
  const [familyNodes, setFamilyNodes] = useNodesState<any>([]);
  const [edges, setEdges] = useEdgesState([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isFirstUser, setIsFirstUser] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const { isAuthenticated, hasRole, user, logout } = useAuth();

  // Добавляем отладочную информацию
  useEffect(() => {
    console.log("Auth Debug:", {
      isAuthenticated,
      user,
      hasEditorRole: hasRole("editor"),
      hasAdminRole: hasRole("admin"),
      token: localStorage.getItem("token"),
    });
  }, [isAuthenticated, user, hasRole]);

  const onNodesChange = useCallback(
    (changes: NodeChange<any>[]) =>
      setFamilyNodes((nds) => applyNodeChanges(changes, nds)),
    []
  );

  // Функция для обновления дерева после создания связей
  const handleRelationshipSuccess = useCallback(async () => {
    console.log("Обновление дерева после создания связи...");
    await getData();
  }, []);

  async function getData() {
    try {
      console.log("Starting getData...");

      // Сначала проверяем количество пользователей в БД
      const familyMembers = await apiClient.get("/family");
      const hasUsers = familyMembers && familyMembers.length > 0;

      console.log("Family members from DB:", familyMembers);
      console.log("Has users:", hasUsers);
      console.log("Number of members:", familyMembers?.length);

      setIsFirstUser(!hasUsers);

      // Затем загружаем узлы для отображения с функцией обновления
      const [nodes, edges] = await getFamilyNodes(handleRelationshipSuccess);
      console.log("Loaded nodes:", nodes);
      console.log("Loaded edges:", edges);
      console.log("Number of nodes:", nodes?.length);

      setFamilyNodes(nodes);
      setEdges(edges as any);
    } catch (error) {
      console.error("Error loading data:", error);
      setIsFirstUser(true);
    }
  }

  useEffect(() => {
    getData();
  }, []);

  const handleAddUser = () => {
    console.log("Add user clicked:", {
      isAuthenticated,
      hasEditorRole: hasRole("editor"),
    });

    if (!isAuthenticated) {
      console.log("User not authenticated, showing auth modal");
      setIsAuthModalOpen(true);
      return;
    }

    if (!hasRole("editor")) {
      console.log("User does not have editor role");
      alert(
        "У вас нет прав для добавления членов семьи. Требуется роль editor или выше."
      );
      return;
    }

    console.log("User can add members");
    setIsAddModalOpen(true);
  };

  const handleCreateUser = async (userData: Partial<FamilyMember>) => {
    try {
      console.log("Sending user data:", userData);

      const newUser = await apiClient.post<FamilyMember>("/family", userData);
      console.log("Received user data:", newUser);

      // Создаем новый узел
      const newNode: Node<any> = {
        id: newUser.id!.toString(),
        type: "defaultCustom",
        position: { x: Math.random() * 400, y: Math.random() * 400 },
        data: {
          member: newUser,
          onRelationshipSuccess: handleRelationshipSuccess,
        },
      };

      setFamilyNodes((nds) => [...nds, newNode]);
      setIsAddModalOpen(false);
      setIsFirstUser(false);
    } catch (error) {
      console.error("Error creating user:", error);
      if (error instanceof Error && error.message.includes("401")) {
        alert("Сессия истекла. Пожалуйста, войдите снова.");
        logout();
      }
    }
  };

  const handleAuthSuccess = () => {
    setIsAuthModalOpen(false);
    // Перезагружаем данные после успешной авторизации
    getData();
  };

  return (
    <div style={{ height: "100%", backgroundColor: "#f8fafd" }}>
      {/* Панель авторизации */}
      <div
        style={{
          position: "absolute",
          top: "10px",
          right: "10px",
          zIndex: 1001,
          display: "flex",
          gap: "10px",
          alignItems: "center",
        }}
      >
        {isAuthenticated ? (
          <>
            <span
              style={{
                fontSize: "14px",
                color: "#666",
                backgroundColor: "white",
                padding: "5px 10px",
                borderRadius: "4px",
                boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
              }}
            >
              {user?.username} ({user?.role})
            </span>
            <Button
              type="default"
              size="small"
              onClick={logout}
              style={{ fontSize: "12px" }}
            >
              Выйти
            </Button>
          </>
        ) : (
          <Button
            type="primary"
            size="small"
            onClick={() => setIsAuthModalOpen(true)}
            style={{ fontSize: "12px" }}
          >
            Войти
          </Button>
        )}
      </div>

      <ReactFlow
        nodes={familyNodes}
        edges={edges}
        onNodesChange={onNodesChange}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
      >
        <Controls />
        <div style={{ display: "flex", justifyContent: "center", gap: "10px" }}>
          <DownloadButton />
          <Legends />
        </div>
      </ReactFlow>

      {/* Информационное сообщение для неавторизованных пользователей */}
      {!isAuthenticated && (
        <div
          style={{
            position: "absolute",
            bottom: "20px",
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 1000,
            backgroundColor: "rgba(255, 255, 255, 0.9)",
            padding: "10px 20px",
            borderRadius: "20px",
            boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
            fontSize: "14px",
            color: "#666",
          }}
        >
          Для добавления и редактирования членов семьи войдите в систему
        </div>
      )}

      {/* Кнопка добавления пользователя - показываем только авторизованным пользователям с правами editor */}
      {isAuthenticated && hasRole("editor") && (
        <>
          {isFirstUser ? (
            // Если нет пользователей - большая кнопка в центре
            <div
              style={{
                position: "absolute",
                top: "50%",
                left: "50%",
                transform: "translate(-50%, -50%)",
                zIndex: 1000,
              }}
            >
              <Button
                type="primary"
                size="large"
                onClick={handleAddUser}
                style={{ fontSize: "18px", padding: "15px 30px" }}
              >
                Создать первого члена семьи
              </Button>
            </div>
          ) : (
            // Если есть пользователи - маленькая кнопка в углу
            <div
              style={{
                position: "absolute",
                top: "20px",
                left: "20px",
                display: "flex",
                justifyContent: "flex-end",
                zIndex: 1000,
              }}
            >
              <Button
                type="primary"
                size="small"
                onClick={handleAddUser}
                style={{ borderRadius: "50%", width: "50px", height: "50px" }}
              >
                +
              </Button>
            </div>
          )}
        </>
      )}

      {/* Модальное окно добавления пользователя */}
      <Modal
        visible={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title={
          isFirstUser ? "Создать первого члена семьи" : "Добавить члена семьи"
        }
        width={600}
      >
        <AddUserForm
          onSubmit={handleCreateUser}
          isFirstUser={isFirstUser}
          existingMembers={[]}
        />
      </Modal>

      {/* Модальное окно авторизации */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onSuccess={handleAuthSuccess}
      />
    </div>
  );
};
