import axios from "axios";
import { FamilyMember } from "../types/member";

const API_BASE_URL = "http://localhost:8080/v1";

// Функция для создания жены/мужа
export const createSpouse = async (data: {
  name: string;
  birthday: string;
  spouseId: string;
  isDivorced?: boolean;
  isFormerSpouse?: boolean; // Новый параметр для определения типа супруга
  existingMemberName?: string; // Имя существующего члена семьи для поиска
  isForPair?: boolean; // Новый параметр - создаем ли для пары
}): Promise<FamilyMember> => {
  try {
    console.log("Creating spouse with data:", data);

    // Определяем, создаем ли мы бывшего супруга или обычного
    const isFormerSpouse = data.isFormerSpouse || false;

    // Создаем нового супруга
    console.log("Creating new spouse...");
    const newSpouseResponse = await axios.post(`${API_BASE_URL}/family`, {
      name: data.name,
      birthday: data.birthday,
      isDivorced: isFormerSpouse, // Если это бывший супруг, то разведен
    });

    const newSpouse = newSpouseResponse.data;
    console.log("New spouse created:", newSpouse);

    // Получаем актуальные данные существующего члена семьи
    console.log("Getting updated existing member data...");
    const existingMemberResponse = await axios.get(`${API_BASE_URL}/family`);
    const allMembers = existingMemberResponse.data;

    // Ищем существующего члена семьи по ID или по имени
    let existingMember = allMembers.find(
      (m: any) => m.id.toString() === data.spouseId
    );

    if (!existingMember && data.existingMemberName) {
      existingMember = allMembers.find(
        (m: any) => m.name === data.existingMemberName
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
        (m: any) => m.spouse_id === existingMember.id && !m.is_divorced
      );

      if (secondMember) {
        console.log("Found second member of pair:", secondMember);

        // Для бывших супругов НЕ изменяем spouse_id существующих членов пары
        // Вместо этого создаем связи в таблице связей

        // Создаем связь между первым членом пары и бывшим супругом
        const relationship1Response = await axios.post(
          `${API_BASE_URL}/relationships`,
          {
            member_id: existingMember.id,
            related_id: newSpouse.id,
            type: "former_spouse",
            is_divorced: true,
          }
        );

        // Создаем связь между вторым членом пары и бывшим супругом
        const relationship2Response = await axios.post(
          `${API_BASE_URL}/relationships`,
          {
            member_id: secondMember.id,
            related_id: newSpouse.id,
            type: "former_spouse",
            is_divorced: true,
          }
        );

        console.log("Former spouse relationships created for pair:", {
          relationship1: relationship1Response.data,
          relationship2: relationship2Response.data,
        });
      }
    } else {
      // Обычная логика для одиночных членов
      if (isFormerSpouse) {
        // Если это бывший супруг, НЕ изменяем spouse_id существующего члена
        // Вместо этого создаем связь в новой таблице связей
        console.log(
          "Creating former spouse relationship in relationships table"
        );

        // Создаем связь в таблице связей
        const relationshipResponse = await axios.post(
          `${API_BASE_URL}/relationships`,
          {
            member_id: existingMember.id,
            related_id: newSpouse.id,
            type: "former_spouse",
            is_divorced: true,
          }
        );

        console.log(
          "Former spouse relationship created:",
          relationshipResponse.data
        );
      } else {
        // Если это текущий супруг, обновляем spouse_id
        console.log("Updating existing member with spouse_id:", newSpouse.id);
        const updateExistingResponse = await axios.put(
          `${API_BASE_URL}/family/${existingMember.id}`,
          {
            spouse_id: newSpouse.id, // Используем snake_case как в backend
            // НЕ меняем статус развода существующего члена
            // is_divorced остается как есть
          }
        );
        console.log(
          "Update existing member response:",
          updateExistingResponse.data
        );

        // Обновляем нового супруга, устанавливая связь с существующим членом
        console.log("Updating new spouse with spouse_id:", existingMember.id);
        const updateNewSpouseResponse = await axios.put(
          `${API_BASE_URL}/family/${newSpouse.id}`,
          {
            spouse_id: existingMember.id, // Используем актуальный ID
            is_divorced: false, // Текущий супруг не разведен
          }
        );
        console.log(
          "Update new spouse response:",
          updateNewSpouseResponse.data
        );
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
      lives_with_parents: data.livesWithParents !== false, // По умолчанию true
      actual_parent_name: data.actualParentName || null,
      actual_parent_info: data.actualParentInfo || null,
    };

    // Устанавливаем связь с родителем
    if (data.parentType === "mother") {
      childData.mother_id = parseInt(data.parentId);
    } else {
      childData.father_id = parseInt(data.parentId);
    }

    const response = await axios.post(`${API_BASE_URL}/family`, childData);
    return response.data;
  } catch (error) {
    console.error("Ошибка при создании ребенка:", error);
    throw error;
  }
};

// Функция для удаления члена семьи
export const deleteFamilyMember = async (memberId: string): Promise<void> => {
  try {
    await axios.delete(`${API_BASE_URL}/family/${memberId}`);
  } catch (error) {
    console.error("Ошибка при удалении члена семьи:", error);
    throw error;
  }
};

// Функция для получения всех членов семьи
export const getAllFamilyMembers = async (): Promise<FamilyMember[]> => {
  try {
    const response = await axios.get(`${API_BASE_URL}/family`);
    return response.data;
  } catch (error) {
    console.error("Ошибка при получении членов семьи:", error);
    throw error;
  }
};

// Функция для получения связей члена семьи
export const getMemberRelationships = async (
  memberId: string
): Promise<any[]> => {
  try {
    const response = await axios.get(
      `${API_BASE_URL}/relationships/${memberId}`
    );
    return response.data;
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

    const response = await axios.put(
      `${API_BASE_URL}/family/${memberId}`,
      updateData
    );
    return response.data;
  } catch (error) {
    console.error("Ошибка при обновлении связей:", error);
    throw error;
  }
};

// Функция для создания множественных бывших супругов
export const createFormerSpouse = async (data: {
  name: string;
  birthday: string;
  memberId: string; // ID члена семьи, для которого создаем бывшего супруга
}): Promise<FamilyMember> => {
  try {
    console.log("Creating former spouse with data:", data);

    // Создаем нового бывшего супруга
    console.log("Creating new former spouse...");
    const newSpouseResponse = await axios.post(`${API_BASE_URL}/family`, {
      name: data.name,
      birthday: data.birthday,
      isDivorced: true, // Бывший супруг разведен
    });

    const newSpouse = newSpouseResponse.data;
    console.log("New former spouse created:", newSpouse);

    // Создаем связь в таблице связей
    const relationshipResponse = await axios.post(
      `${API_BASE_URL}/relationships`,
      {
        member_id: parseInt(data.memberId),
        related_id: newSpouse.id,
        type: "former_spouse",
        is_divorced: true,
      }
    );

    console.log("Relationship created:", relationshipResponse.data);

    console.log("Former spouse creation completed successfully");
    return newSpouse;
  } catch (error) {
    console.error("Ошибка при создании бывшего супруга:", error);
    throw error;
  }
};
