import { apiClient } from "../../shared/api/apiClient";
import dagre from "dagre";

const nodeWidth = 300; // Ширина узла
const nodeHeight = 300; // Высота узла
const horizontalSpacing = 300;
const verticalSpacing = 200;

interface FamilyMemberPartial {
  id: number;
  name: string;
  birthday: string;
  photo_url: string;
  mother_id: number | null;
  father_id: number | null;
  spouse_id: number | null;
  is_divorced?: boolean; // Добавляем поле развода
  gender?: string; // Добавляем поле пола
}

export async function getFamilyNodes(onRelationshipSuccess?: () => void) {
  try {
    console.log("getFamilyNodes: Starting...");
    const familyMembers = await apiClient.get("/family");
    console.log("getFamilyNodes: Received family members:", familyMembers);

    // Загружаем все связи из таблицы family_relationships
    const allRelationships: any[] = [];
    for (const member of familyMembers) {
      try {
        const relationships = await apiClient.get(
          `/relationships/${member.id}`
        );
        allRelationships.push(...relationships);
      } catch (error) {
        // Игнорируем ошибки, если связей нет
      }
    }

    console.log("getFamilyNodes: Processing members for pairs...");
    // Группируем супругов в пары (только не разведенные)
    const spousePairs = new Map<string, FamilyMemberPartial[]>();
    const processedIds = new Set<string>();

    familyMembers.forEach((member: FamilyMemberPartial) => {
      const memberId = member.id?.toString();
      if (!memberId || processedIds.has(memberId)) return;

      if (member.spouse_id && !member.is_divorced) {
        const spouseId = member.spouse_id.toString();
        const spouse = familyMembers.find(
          (m: FamilyMemberPartial) => m.id?.toString() === spouseId
        );

        if (spouse && !processedIds.has(spouseId) && !spouse.is_divorced) {
          // Создаем пару супругов только если оба не разведены
          const pairKey =
            member.id < spouse.id
              ? `${member.id}-${spouse.id}`
              : `${spouse.id}-${member.id}`;

          spousePairs.set(pairKey, [member, spouse]);
          processedIds.add(memberId);
          processedIds.add(spouseId);
        } else {
          // Если супруг разведен или не найден, добавляем как одиночный
          processedIds.add(memberId);
        }
      } else {
        // Одиночный член семьи (включая разведенных)
        processedIds.add(memberId);
      }
    });

    // Создаем узлы
    const nodesRaw: any[] = [];

    // Добавляем парные узлы
    spousePairs.forEach((pair, pairKey) => {
      const [member1, member2] = pair;
      const member1Id = member1.id?.toString();
      const member2Id = member2.id?.toString();

      if (!member1Id || !member2Id) return;

      nodesRaw.push({
        id: pairKey,
        data: {
          members: [
            {
              ...member1,
              _id: member1Id,
            },
            {
              ...member2,
              _id: member2Id,
            },
          ],
          onRelationshipSuccess: onRelationshipSuccess,
        },
        type: "pairNode",
      });
    });

    // Добавляем одиночные узлы (включая разведенных супругов)
    familyMembers.forEach((member: FamilyMemberPartial) => {
      const memberId = member.id?.toString();
      if (!memberId) return;

      // Проверяем, не является ли член частью пары
      const isInPair = Array.from(spousePairs.values()).some((pair) =>
        pair.some((m) => m.id?.toString() === memberId)
      );

      if (!isInPair) {
        nodesRaw.push({
          id: memberId,
          data: {
            member: {
              ...member,
              _id: memberId,
            },
            onRelationshipSuccess: onRelationshipSuccess,
          },
          type: "defaultCustom",
        });
      }
    });

    // Создаем связи на основе данных из базы
    const edges: any = [];
    const createdEdgeIds = new Set<string>(); // Для отслеживания созданных edges

    console.log("=== DEBUGGING PARENT-CHILD RELATIONSHIPS ===");
    console.log("Spouse pairs:", Array.from(spousePairs.entries()));

    // Сначала создаем все связи родитель-ребенок (вертикальные)
    familyMembers.forEach((member: FamilyMemberPartial) => {
      const memberId = member.id?.toString();
      if (!memberId) return;

      // Определяем target ID - если член семьи в паре, используем ID пары, иначе индивидуальный ID
      let targetId = memberId;
      const isMemberInPair = Array.from(spousePairs.values()).some((pair) =>
        pair.some((m) => m.id?.toString() === memberId)
      );

      if (isMemberInPair) {
        // Если член семьи в паре, находим ID пары
        for (const [pairKey, pair] of spousePairs.entries()) {
          if (pair.some((m) => m.id?.toString() === memberId)) {
            targetId = pairKey;
            break;
          }
        }
      }

      console.log(
        `Member ${memberId} (${member.name}): targetId=${targetId}, isInPair=${isMemberInPair}`
      );

      // Связь с матерью
      if (member.mother_id) {
        const motherId = member.mother_id.toString();
        const mother = familyMembers.find(
          (m: FamilyMemberPartial) => m.id?.toString() === motherId
        );

        if (mother) {
          // Проверяем, является ли мать частью пары (только если не разведена)
          let sourceId = motherId;
          if (mother?.spouse_id && !mother.is_divorced) {
            // Если мать в браке, связываем с парой
            const spouseId = mother.spouse_id.toString();
            const spouse = familyMembers.find(
              (m: FamilyMemberPartial) => m.id?.toString() === spouseId
            );
            if (spouse && !spouse.is_divorced) {
              const pairKey =
                parseInt(motherId) < parseInt(spouseId)
                  ? `${motherId}-${spouseId}`
                  : `${spouseId}-${motherId}`;
              sourceId = pairKey;
            }
          }

          console.log(
            `Creating mother edge: ${sourceId} -> ${targetId} for member ${memberId}`
          );

          const motherEdgeId = `edge-${sourceId}-${targetId}`;
          if (!createdEdgeIds.has(motherEdgeId)) {
            edges.push({
              id: motherEdgeId,
              source: sourceId,
              target: targetId,
              type: "floating",
              label: "мать",
              data: {
                isHorizontal: false,
                relationshipType: "parent_child",
                label: "мать",
              },
            });
            createdEdgeIds.add(motherEdgeId);
          } else {
            console.log(
              `Mother edge already exists, skipping: ${motherEdgeId}`
            );
          }
        } else {
          console.log(
            `Member ${memberId} (${member.name}) has mother_id ${member.mother_id} but mother not found`
          );
        }
      } else {
        console.log(
          `Member ${memberId} (${member.name}) has no mother_id: ${member.mother_id}`
        );
      }

      // Связь с отцом
      if (member.father_id) {
        const fatherId = member.father_id.toString();
        const father = familyMembers.find(
          (m: FamilyMemberPartial) => m.id?.toString() === fatherId
        );

        if (father) {
          // Проверяем, является ли отец частью пары (только если не разведен)
          let sourceId = fatherId;
          if (father?.spouse_id && !father.is_divorced) {
            // Если отец в браке, связываем с парой
            const spouseId = father.spouse_id.toString();
            const spouse = familyMembers.find(
              (m: FamilyMemberPartial) => m.id?.toString() === spouseId
            );
            if (spouse && !spouse.is_divorced) {
              const pairKey =
                parseInt(fatherId) < parseInt(spouseId)
                  ? `${fatherId}-${spouseId}`
                  : `${spouseId}-${fatherId}`;
              sourceId = pairKey;
            }
          }

          console.log(
            `Creating father edge: ${sourceId} -> ${targetId} for member ${memberId}`
          );

          const fatherEdgeId = `edge-${sourceId}-${targetId}`;
          if (!createdEdgeIds.has(fatherEdgeId)) {
            edges.push({
              id: fatherEdgeId,
              source: sourceId,
              target: targetId,
              type: "floating",
              label: "отец",
              data: {
                isHorizontal: false,
                relationshipType: "parent_child",
                label: "отец",
              },
            });
            createdEdgeIds.add(fatherEdgeId);
          } else {
            console.log(
              `Father edge already exists, skipping: ${fatherEdgeId}`
            );
          }
        } else {
          console.log(
            `Member ${memberId} (${member.name}) has father_id ${member.father_id} but father not found`
          );
        }
      } else {
        console.log(
          `Member ${memberId} (${member.name}) has no father_id: ${member.father_id}`
        );
      }
    });

    // Теперь создаем связи бывших супругов (горизонтальные)
    console.log("=== CREATING DIVORCED SPOUSE RELATIONSHIPS ===");

    familyMembers.forEach((member: FamilyMemberPartial) => {
      const memberId = member.id?.toString();
      if (!memberId) return;

      // Связь с супругом (только для разведенных пар, чтобы показать статус)
      if (member.spouse_id && member.is_divorced) {
        const spouseId = member.spouse_id.toString();
        const spouse = familyMembers.find(
          (m: FamilyMemberPartial) => m.id?.toString() === spouseId
        );

        if (spouse) {
          // Определяем правильную подпись
          let label = "разведены";

          // Если у нас есть информация о поле, используем её
          if (member.gender && spouse.gender) {
            if (member.gender === "male" && spouse.gender === "female") {
              label = "бывшая жена";
            } else if (member.gender === "female" && spouse.gender === "male") {
              label = "бывший муж";
            } else {
              label = "бывший супруг";
            }
          } else {
            // Если нет информации о поле, используем общую подпись
            label = "бывший супруг";
          }

          // Определяем источник и цель связи
          let sourceId = memberId; // Текущий член семьи
          let targetId = spouseId; // Бывший супруг

          // Проверяем, является ли текущий член семьи частью пары
          const isMemberInPair = Array.from(spousePairs.values()).some((pair) =>
            pair.some((m) => m.id?.toString() === memberId)
          );

          if (isMemberInPair) {
            // Если член семьи в паре, находим ID пары
            for (const [pairKey, pair] of spousePairs.entries()) {
              if (pair.some((m) => m.id?.toString() === memberId)) {
                sourceId = pairKey;
                break;
              }
            }
          }

          console.log(
            `Creating divorced edge: ${sourceId} -> ${targetId} with label: ${label}`
          );

          const divorcedEdgeId = `edge-${sourceId}-${targetId}`;
          if (!createdEdgeIds.has(divorcedEdgeId)) {
            edges.push({
              id: divorcedEdgeId,
              source: sourceId,
              target: targetId,
              type: "horizontal", // Возвращаем к horizontal
              label: label,
              // Добавляем стили для горизонтальной линии
              style: {
                stroke: "#999",
                strokeWidth: 2,
              },
              // Указываем, что это горизонтальная связь
              data: {
                isHorizontal: true, // Возвращаем к true
                relationshipType: "divorced_spouse",
                label: label,
              },
            });
            createdEdgeIds.add(divorcedEdgeId);
          } else {
            console.log(
              `Divorced edge already exists, skipping: ${divorcedEdgeId}`
            );
          }
        }
      }
    });

    // Создаем edges для связей из таблицы family_relationships
    console.log("=== PROCESSING RELATIONSHIPS TABLE ===");
    console.log("All relationships from table:", allRelationships);

    for (const relationship of allRelationships) {
      console.log(
        `Processing relationship: ${relationship.type} - ${relationship.member_id} -> ${relationship.related_id}`
      );

      if (relationship.type === "former_spouse") {
        const memberId = relationship.member_id.toString();
        const relatedId = relationship.related_id.toString();

        // Находим члена семьи и связанного с ним
        const member = familyMembers.find(
          (m: FamilyMemberPartial) => m.id?.toString() === memberId
        );
        const related = familyMembers.find(
          (m: FamilyMemberPartial) => m.id?.toString() === relatedId
        );

        if (member && related) {
          // Проверяем, не является ли это связью родитель-ребенок
          const isParentChildRelationship =
            (member.mother_id && member.mother_id.toString() === relatedId) ||
            (member.father_id && member.father_id.toString() === relatedId) ||
            (related.mother_id && related.mother_id.toString() === memberId) ||
            (related.father_id && related.father_id.toString() === memberId);

          if (isParentChildRelationship) {
            console.log(
              `Skipping parent-child relationship marked as former_spouse: ${memberId} -> ${relatedId}`
            );
            continue;
          }

          // Дополнительная проверка: не создаем связи former_spouse для узлов, которые уже связаны как родитель-ребенок
          const existingParentChildEdge = edges.find(
            (e: any) =>
              (e.source === memberId && e.target === relatedId) ||
              (e.source === relatedId && e.target === memberId)
          );

          if (existingParentChildEdge) {
            console.log(
              `Skipping former_spouse relationship because parent-child edge already exists: ${memberId} -> ${relatedId}`
            );
            continue;
          }

          console.log(
            `Creating former spouse relationship: ${memberId} -> ${relatedId}`
          );

          // Определяем источник и цель связи
          let sourceId = memberId;
          let targetId = relatedId;

          // Проверяем, является ли член семьи частью пары
          const isMemberInPair = Array.from(spousePairs.values()).some((pair) =>
            pair.some((m) => m.id?.toString() === memberId)
          );

          if (isMemberInPair) {
            // Если член семьи в паре, находим ID пары
            for (const [pairKey, pair] of spousePairs.entries()) {
              if (pair.some((m) => m.id?.toString() === memberId)) {
                sourceId = pairKey;
                break;
              }
            }
          }

          // Проверяем, не создали ли мы уже такую связь
          const edgeId = `edge-relationship-${sourceId}-${targetId}`;
          const reverseEdgeId = `edge-relationship-${targetId}-${sourceId}`;

          if (createdEdgeIds.has(edgeId) || createdEdgeIds.has(reverseEdgeId)) {
            continue;
          }

          // Определяем подпись
          let label = "бывший супруг";
          if (member.gender && related.gender) {
            if (member.gender === "male" && related.gender === "female") {
              label = "бывшая жена";
            } else if (
              member.gender === "female" &&
              related.gender === "male"
            ) {
              label = "бывший муж";
            }
          }

          // Создаем горизонтальную связь для бывших супругов
          edges.push({
            id: edgeId,
            source: sourceId,
            target: targetId,
            type: "horizontal", // Возвращаем к horizontal
            label: label,
            // Добавляем стили для горизонтальной линии
            style: {
              stroke: "#999",
              strokeWidth: 2,
            },
            // Указываем, что это горизонтальная связь
            data: {
              isHorizontal: true, // Возвращаем к true
              relationshipType: "former_spouse",
              label: label,
            },
          });

          createdEdgeIds.add(edgeId);
        }
      }
    }

    console.log("=== FINAL EDGES ===");
    console.log("Total edges created:", edges.length);
    edges.forEach((edge: any) => {
      console.log(
        `Edge: ${edge.source} -> ${edge.target} (${edge.label}) - type: ${edge.type}, isHorizontal: ${edge.data?.isHorizontal}`
      );
    });

    const [layoutedNodes, processedEdges] = getLayoutedElements(
      nodesRaw,
      edges
    );

    console.log("=== FINAL RETURN FROM getFamilyNodes ===");
    console.log("Layouted nodes count:", layoutedNodes.length);
    console.log("Processed edges count:", processedEdges.length);
    console.log("Processed edges:", processedEdges);

    return [layoutedNodes, processedEdges];
  } catch (error) {
    console.error("Error fetching data:", error);
    return [[], []];
  }
}

const getLayoutedElements = (
  nodes: Array<{ id: string }>,
  edges: any[],
  customHorizontalSpacing: number = horizontalSpacing,
  customVerticalSpacing: number = verticalSpacing
) => {
  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setGraph({
    rankdir: "TB",
    nodesep: customHorizontalSpacing, // Возвращаем к нормальным отступам
    ranksep: customVerticalSpacing,
  });
  dagreGraph.setDefaultEdgeLabel(() => ({}));

  nodes.forEach((node) => {
    dagreGraph.setNode(node.id, { width: nodeWidth, height: nodeHeight });
  });

  // Разделяем edges на вертикальные (дети) и горизонтальные (бывшие супруги)
  const verticalEdges: any[] = [];
  const horizontalEdges: any[] = [];

  console.log("=== PROCESSING EDGES IN getLayoutedElements ===");
  console.log("Total edges to process:", edges.length);

  // Разделяем edges на вертикальные (родитель-ребенок) и горизонтальные (бывшие супруги)
  edges.forEach((edge) => {
    console.log(
      `Processing edge: ${edge.source} -> ${edge.target} (${edge.label}), isHorizontal: ${edge.data?.isHorizontal}`
    );

    if (
      edge.data?.relationshipType === "divorced_spouse" ||
      edge.data?.relationshipType === "former_spouse"
    ) {
      // Для бывших супругов не добавляем в dagre, разместим вручную
      horizontalEdges.push(edge);
      console.log(
        `Added to horizontal edges: ${edge.source} -> ${edge.target}`
      );
    } else {
      // Для вертикальных связей (родитель-ребенок) используем dagre
      verticalEdges.push(edge);
      dagreGraph.setEdge(edge.source, edge.target);
      console.log(`Added to vertical edges: ${edge.source} -> ${edge.target}`);
    }
  });

  console.log(
    `Vertical edges: ${verticalEdges.length}, Horizontal edges: ${horizontalEdges.length}`
  );

  // Применяем layout только для вертикальных связей
  dagre.layout(dagreGraph);

  const layoutedNodes = nodes.map((node) => {
    const { x, y } = dagreGraph.node(node.id);
    return {
      ...node,
      position: { x: x, y },
    };
  });

  console.log("=== NODES AFTER DAGRE LAYOUT ===");
  layoutedNodes.forEach((node) => {
    console.log(`Node ${node.id}: (${node.position.x}, ${node.position.y})`);
  });

  // Теперь размещаем бывших супругов рядом с их бывшими партнерами
  const occupiedPositions = new Set<string>();

  // Сначала добавляем все уже размещенные узлы в систему отслеживания
  layoutedNodes.forEach((node) => {
    const positionKey = `${Math.round(node.position.x / 50)},${Math.round(
      node.position.y / 50
    )}`;
    occupiedPositions.add(positionKey);
    console.log(
      `Marking position as occupied: ${positionKey} for node ${node.id}`
    );
  });

  // Функция для проверки и получения свободной позиции
  const getFreePosition = (
    x: number,
    y: number,
    nodeId: string
  ): { x: number; y: number } => {
    const tolerance = 50;
    let currentX = x;
    let currentY = y;
    let attempts = 0;
    const maxAttempts = 100;

    while (attempts < maxAttempts) {
      const positionKey = `${Math.round(currentX / tolerance)},${Math.round(
        currentY / tolerance
      )}`;

      if (!occupiedPositions.has(positionKey)) {
        occupiedPositions.add(positionKey);
        console.log(
          `Found free position for ${nodeId} at (${currentX}, ${currentY})`
        );
        return { x: currentX, y: currentY };
      }

      // Сдвигаем позицию вправо
      currentX += nodeWidth + customHorizontalSpacing;
      attempts++;
    }

    console.log(
      `Could not find free position for ${nodeId}, using original (${x}, ${y})`
    );
    return { x, y };
  };

  // Группируем бывших супругов по источнику
  const formerSpouseGroups = new Map<string, any[]>();
  horizontalEdges.forEach((edge) => {
    const sourceId = edge.source;
    if (!formerSpouseGroups.has(sourceId)) {
      formerSpouseGroups.set(sourceId, []);
    }
    formerSpouseGroups.get(sourceId)!.push(edge);
  });

  console.log("=== FORMER SPOUSE GROUPS ===");
  formerSpouseGroups.forEach((edges, sourceId) => {
    console.log(`Source ${sourceId} has ${edges.length} former spouses`);
  });

  // Создаем карту узлов по уровням
  const nodesByLevel = new Map<number, any[]>();
  layoutedNodes.forEach((node) => {
    const level = Math.round(node.position.y / 50) * 50;
    if (!nodesByLevel.has(level)) {
      nodesByLevel.set(level, []);
    }
    nodesByLevel.get(level)!.push(node);
  });

  // Сортируем уровни по Y координате
  const sortedLevels = Array.from(nodesByLevel.keys()).sort((a, b) => a - b);
  console.log(`Sorted levels: ${sortedLevels.join(", ")}`);

  // Размещаем бывших супругов по уровням, начиная с верхнего
  sortedLevels.forEach((level) => {
    const nodesAtLevel = nodesByLevel.get(level) || [];

    // Сортируем узлы на этом уровне по X координате (слева направо)
    nodesAtLevel.sort((a, b) => a.position.x - b.position.x);

    console.log(`Processing level ${level} with ${nodesAtLevel.length} nodes`);

    nodesAtLevel.forEach((sourceNode) => {
      const edges = formerSpouseGroups.get(sourceNode.id);
      if (!edges || edges.length === 0) return;

      console.log(
        `Positioning ${edges.length} former spouses for source ${sourceNode.id} at level ${level}`
      );

      // Сортируем edges по ID для стабильного размещения
      edges.sort((a, b) => a.id.localeCompare(b.id));

      edges.forEach((edge, index) => {
        const targetNode = layoutedNodes.find((n) => n.id === edge.target);
        if (!targetNode) return;

        // Размещаем бывшего супруга рядом с бывшим партнером (горизонтально)
        const sourceX = sourceNode.position.x;
        const sourceY = sourceNode.position.y;

        // Размещаем горизонтально справа от бывшего партнера
        const baseOffset = nodeWidth + customHorizontalSpacing;
        const desiredX =
          sourceX +
          baseOffset +
          index * (nodeWidth + customHorizontalSpacing * 1.5);

        // Размещаем на том же Y уровне, что и бывший партнер
        const desiredY = sourceY;

        // Получаем свободную позицию
        const freePosition = getFreePosition(desiredX, desiredY, edge.target);

        targetNode.position.x = freePosition.x;
        targetNode.position.y = freePosition.y;

        console.log(
          `Positioning former spouse ${edge.target} at (${targetNode.position.x}, ${targetNode.position.y}) - index ${index}`
        );
      });
    });
  });

  console.log("=== RETURNING FROM getLayoutedElements ===");
  console.log("Layouted nodes count:", layoutedNodes.length);
  console.log("Original edges count:", edges.length);
  console.log("All edges being returned:", edges);

  return [layoutedNodes, edges];
};
