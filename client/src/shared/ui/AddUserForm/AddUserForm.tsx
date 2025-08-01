import React, { useState } from "react";
import { Button } from "../Button/Button";
import { FamilyMember } from "../../types/member";

interface AddUserFormProps {
  onSubmit: (userData: Partial<FamilyMember>) => void;
  isFirstUser: boolean;
  existingMembers: FamilyMember[];
}

export const AddUserForm: React.FC<AddUserFormProps> = ({
  onSubmit,
  isFirstUser,
  existingMembers,
}) => {
  const [formData, setFormData] = useState<Partial<FamilyMember>>({
    name: "",
    birthday: "",
    mother: "",
    father: "",
    photoUrl: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Валидация обязательных полей
    if (!formData.name?.trim()) {
      alert("Имя обязательно!");
      return;
    }

    if (!formData.birthday) {
      alert("Дата рождения обязательна!");
      return;
    }

    // Конвертируем пустые строки в null для числовых полей
    const submitData = {
      name: formData.name.trim(),
      birthday: formData.birthday,
      mother_id:
        formData.mother && formData.mother !== ""
          ? parseInt(formData.mother)
          : null,
      father_id:
        formData.father && formData.father !== ""
          ? parseInt(formData.father)
          : null,
      photo_url: formData.photoUrl || "",
    };

    console.log("Form submitting data:", submitData);
    onSubmit(submitData);
  };

  const handleChange = (field: keyof FamilyMember, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  return (
    <form onSubmit={handleSubmit} style={{ padding: "20px" }}>
      <div style={{ marginBottom: "15px" }}>
        <label
          style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}
        >
          Имя *
        </label>
        <input
          type="text"
          value={formData.name || ""}
          onChange={(e) => handleChange("name", e.target.value)}
          required
          style={{
            width: "100%",
            padding: "8px",
            border: "1px solid #d9d9d9",
            borderRadius: "4px",
          }}
        />
      </div>

      <div style={{ marginBottom: "15px" }}>
        <label
          style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}
        >
          Дата рождения *
        </label>
        <input
          type="date"
          value={formData.birthday || ""}
          onChange={(e) => handleChange("birthday", e.target.value)}
          required
          style={{
            width: "100%",
            padding: "8px",
            border: "1px solid #d9d9d9",
            borderRadius: "4px",
          }}
        />
      </div>

      <div style={{ marginBottom: "15px" }}>
        <label
          style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}
        >
          URL фотографии
        </label>
        <input
          type="url"
          value={formData.photoUrl || ""}
          onChange={(e) => handleChange("photoUrl", e.target.value)}
          placeholder="https://example.com/photo.jpg"
          style={{
            width: "100%",
            padding: "8px",
            border: "1px solid #d9d9d9",
            borderRadius: "4px",
          }}
        />
      </div>

      <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end" }}>
        <Button type="default" onClick={() => onSubmit({})}>
          Отмена
        </Button>
        <Button type="primary" htmlType="submit">
          {isFirstUser ? "Создать" : "Добавить"}
        </Button>
      </div>
    </form>
  );
};

export default AddUserForm;
