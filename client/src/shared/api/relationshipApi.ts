import { apiClient } from "./apiClient";
import { FamilyMember, FamilyRelationship } from "../types/member";

// Функция для создания жены/мужа
export const createSpouse = async (data: {
  name: string;
  birthday: string;
  spouseId: string;
  isDivorced?: boolean;
  isFormerSpouse?: boolean;
  existingMemberName?: string;
  isForPair?: boolean;
}): Promise<FamilyMember> => {
  try {
    console.log("Creating spouse with data:", data);

    const isFormerSpouse = data.isFormerSpouse || false;

    // Создаем нового супруга
    console.log("Creating new spouse...");
    const newSpouse = await apiClient.post<FamilyMember>("/family", {
      name: data.name,
      birthday: data.birthday,
      is_divorced: isFormerSpouse,
    });

    console.log("New spouse created:", newSpouse);

    // Получаем актуальные данные существующего члена семьи
    console.log("Getting updated existing member data...");
    const allMembers = await apiClient.get<FamilyMember[]>("/family");

    // Ищем существующего члена семьи по ID или по имени
    let existingMember = allMembers.find(
      (m: FamilyMember) => m.id?.toString() === data.spouseId
    );

    if (!existingMember && data.existingMemberName) {
      existingMember = allMembers.find(
        (m: FamilyMember) => m.name === data.existingMemberName
      );
    }

    if (!existingMember) {
      console.error("Available members:", allMembers);
      throw new Error(`Existing member with ID ${data.spouseId} not found`);
    }

    console.log("Found existing member:", existingMember);

    // Если это бывший супруг для пары, связываем его с обоими членами пары
    if (isFormerSpouse && data.isForPair) {
      // Ищем второго члена пары
      const secondMember = allMembers.find(
        (m: FamilyMember) => m.spouse_id === existingMember.id && !m.is_divorced
      );

      if (secondMember) {
        console.log("Found second member of pair:", secondMember);

        // Создаем связь между первым членом пары и бывшим супругом
        await apiClient.post("/relationships", {
          member_id: existingMember.id,
          related_id: newSpouse.id,
          type: "former_spouse",
          is_divorced: true,
        });

        // Создаем связь между вторым членом пары и бывшим супругом
        await apiClient.post("/relationships", {
          member_id: secondMember.id,
          related_id: newSpouse.id,
          type: "former_spouse",
          is_divorced: true,
        });

        console.log("Former spouse relationships created for pair");
      }
    } else {
      // Обычная логика для одиночных членов
      if (isFormerSpouse) {
        // Создаем связь в таблице связей
        console.log(
          "Creating former spouse relationship in relationships table"
        );

        await apiClient.post("/relationships", {
          member_id: existingMember.id,
          related_id: newSpouse.id,
          type: "former_spouse",
          is_divorced: true,
        });

        console.log("Former spouse relationship created");
      } else {
        // Если это текущий супруг, обновляем spouse_id
        console.log("Updating existing member with spouse_id:", newSpouse.id);
        await apiClient.put(`/family/${existingMember.id}`, {
          spouse_id: newSpouse.id,
        });

        // Обновляем нового супруга, устанавливая связь с существующим членом
        console.log("Updating new spouse with spouse_id:", existingMember.id);
        await apiClient.put(`/family/${newSpouse.id}`, {
          spouse_id: existingMember.id,
          is_divorced: false,
        });
      }
    }

    console.log("Spouse creation completed successfully");
    return newSpouse;
  } catch (error) {
    console.error("Ошибка при создании супруга:", error);
    throw error;
  }
};

// Функция для создания ребенка
export const createChild = async (data: {
  name: string;
  birthday: string;
  parentId: string;
  parentType: "mother" | "father";
  livesWithParents?: boolean;
  actualParentName?: string | null;
  actualParentInfo?: string | null;
}): Promise<FamilyMember> => {
  try {
    const childData: any = {
      name: data.name,
      birthday: data.birthday,
      lives_with_parents: data.livesWithParents !== false,
      actual_parent_name: data.actualParentName || null,
      actual_parent_info: data.actualParentInfo || null,
    };

    // Устанавливаем связь с родителем
    if (data.parentType === "mother") {
      childData.mother_id = parseInt(data.parentId);
    } else {
      childData.father_id = parseInt(data.parentId);
    }

    const response = await apiClient.post<FamilyMember>("/family", childData);
    return response;
  } catch (error) {
    console.error("Ошибка при создании ребенка:", error);
    throw error;
  }
};

// Функция для удаления члена семьи
export const deleteFamilyMember = async (memberId: string): Promise<void> => {
  try {
    await apiClient.delete(`/family/${memberId}`);
  } catch (error) {
    console.error("Ошибка при удалении члена семьи:", error);
    throw error;
  }
};

// Функция для получения всех членов семьи
export const getAllFamilyMembers = async (): Promise<FamilyMember[]> => {
  try {
    const response = await apiClient.get<FamilyMember[]>("/family");
    return response;
  } catch (error) {
    console.error("Ошибка при получении членов семьи:", error);
    throw error;
  }
};

// Функция для получения связей члена семьи
export const getMemberRelationships = async (
  memberId: string
): Promise<FamilyRelationship[]> => {
  try {
    const response = await apiClient.get<FamilyRelationship[]>(
      `/relationships/${memberId}`
    );
    return response;
  } catch (error) {
    console.error("Ошибка при получении связей члена семьи:", error);
    return [];
  }
};

// Функция для обновления связей существующего члена семьи
export const updateMemberRelationships = async (
  memberId: string,
  relationships: {
    spouseId?: string;
    mother?: string;
    father?: string;
  }
): Promise<FamilyMember> => {
  try {
    const updateData: any = {};

    if (relationships.spouseId) {
      updateData.spouse_id = parseInt(relationships.spouseId);
    }
    if (relationships.mother) {
      updateData.mother_id = parseInt(relationships.mother);
    }
    if (relationships.father) {
      updateData.father_id = parseInt(relationships.father);
    }

    const response = await apiClient.put<FamilyMember>(
      `/family/${memberId}`,
      updateData
    );
    return response;
  } catch (error) {
    console.error("Ошибка при обновлении связей:", error);
    throw error;
  }
};

// Функция для создания множественных бывших супругов
export const createFormerSpouse = async (data: {
  name: string;
  birthday: string;
  memberId: string;
}): Promise<FamilyMember> => {
  try {
    console.log("Creating former spouse with data:", data);

    // Создаем нового бывшего супруга
    console.log("Creating new former spouse...");
    const newSpouse = await apiClient.post<FamilyMember>("/family", {
      name: data.name,
      birthday: data.birthday,
      is_divorced: true,
    });

    console.log("New former spouse created:", newSpouse);

    // Создаем связь в таблице связей
    await apiClient.post("/relationships", {
      member_id: parseInt(data.memberId),
      related_id: newSpouse.id,
      type: "former_spouse",
      is_divorced: true,
    });

    console.log("Former spouse creation completed successfully");
    return newSpouse;
  } catch (error) {
    console.error("Ошибка при создании бывшего супруга:", error);
    throw error;
  }
};
