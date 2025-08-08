import { useState, useEffect } from "react";
import { FamilyMember } from "../types/member";
import { apiClient } from "../api/apiClient";

export const useFamilyMembers = () => {
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchMembers = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiClient.get<FamilyMember[]>("/family");
      setMembers(data);
    } catch (err) {
      console.error("Error fetching data:", err);
      setError("Ошибка при загрузке данных");
    } finally {
      setLoading(false);
    }
  };

  const addMember = async (memberData: Partial<FamilyMember>) => {
    try {
      const response = await apiClient.post<FamilyMember>(
        "/family",
        memberData
      );
      setMembers((prev) => [...prev, response]);
      return response;
    } catch (err) {
      console.error("Error adding member:", err);
      throw err;
    }
  };

  const updateMember = async (
    id: string,
    memberData: Partial<FamilyMember>
  ) => {
    try {
      const response = await apiClient.put<FamilyMember>(
        `/family/${id}`,
        memberData
      );
      setMembers((prev) =>
        prev.map((member) => (member.id?.toString() === id ? response : member))
      );
      return response;
    } catch (err) {
      console.error("Error updating member:", err);
      throw err;
    }
  };

  const deleteMember = async (id: string) => {
    try {
      await apiClient.delete(`/family/${id}`);
      setMembers((prev) =>
        prev.filter((member) => member.id?.toString() !== id)
      );
    } catch (err) {
      console.error("Error deleting member:", err);
      throw err;
    }
  };

  useEffect(() => {
    fetchMembers();
  }, []);

  return {
    members,
    loading,
    error,
    fetchMembers,
    addMember,
    updateMember,
    deleteMember,
  };
};
