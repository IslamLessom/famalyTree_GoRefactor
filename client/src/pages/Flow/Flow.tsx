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
      // Сначала проверяем количество пользователей в БД
      const response = await fetch("http://localhost:8080/v1/family");
      const familyMembers = await response.json();
      const hasUsers = familyMembers && familyMembers.length > 0;

      console.log("Family members from DB:", familyMembers);
      console.log("Has users:", hasUsers);

      setIsFirstUser(!hasUsers);

      // Затем загружаем узлы для отображения с функцией обновления
      const [nodes, edges] = await getFamilyNodes(handleRelationshipSuccess);
      console.log("Loaded nodes:", nodes);
      console.log("Loaded edges:", edges);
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
    setIsAddModalOpen(true);
  };

  const handleCreateUser = async (userData: Partial<FamilyMember>) => {
    try {
      console.log("Sending user data:", userData);

      const response = await fetch("http://localhost:8080/v1/family", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(userData),
      });

      if (response.ok) {
        const newUser = await response.json();
        console.log("Received user data:", newUser);

        // Создаем новый узел
        const newNode: Node<any> = {
          id: newUser.id.toString(),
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
      } else {
        console.error("Response not ok:", response.status, response.statusText);
      }
    } catch (error) {
      console.error("Error creating user:", error);
    }
  };

  return (
    <div style={{ height: "100%", backgroundColor: "#f8fafd" }}>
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

      {/* Кнопка добавления пользователя */}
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
            right: "700px",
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
    </div>
  );
};
