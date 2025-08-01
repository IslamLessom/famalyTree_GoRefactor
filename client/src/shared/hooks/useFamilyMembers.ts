import { useState, useEffect } from "react";
import axios from "axios";
import { FamilyMember } from "../types/member";

export const useFamilyMembers = () => {
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchMembers = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get("http://localhost:8080/v1/family");
      setMembers(response.data);
    } catch (err) {
      console.error("Error fetching data:", err);
      setError("Ошибка при загрузке данных");
    } finally {
      setLoading(false);
    }
  };

  const addMember = async (memberData: Partial<FamilyMember>) => {
    try {
      const response = await axios.post(
        "http://localhost:8080/v1/family",
        memberData
      );
      setMembers((prev) => [...prev, response.data.member]);
      return response.data.member;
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
      const response = await axios.put(
        `http://localhost:8080/v1/family/${id}`,
        memberData
      );
      setMembers((prev) =>
        prev.map((member) =>
          member._id === id ? response.data.member : member
        )
      );
      return response.data.member;
    } catch (err) {
      console.error("Error updating member:", err);
      throw err;
    }
  };

  const deleteMember = async (id: string) => {
    try {
      await axios.delete(`http://localhost:8080/v1/family/${id}`);
      setMembers((prev) => prev.filter((member) => member._id !== id));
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
