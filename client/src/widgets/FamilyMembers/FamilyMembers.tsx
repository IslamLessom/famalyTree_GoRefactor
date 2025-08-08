import React, { useState } from "react";
import {
  FamilyMembersContainer,
  FamilyMemberStyle,
  ImageMember,
  MemberInfoBlock,
  MemberName,
  MemberDate,
} from "./FamalyMembers.styled";
import { SearchInput } from "../../shared/ui/SearchInput/SearchInput";
import { useFamilyMembers } from "../../shared/hooks/useFamilyMembers";
import { FamilyMember } from "../../shared/types/member";

interface FamilyMembersComponentProps {
  onEdit: (id: string | null) => void;
}

const formatBirthday = (birthday: string) => {
  if (!birthday) return "";
  try {
    const date = new Date(birthday);
    return date.toLocaleDateString("ru-RU");
  } catch {
    return birthday;
  }
};

export const FamilyMembers = ({ onEdit }: FamilyMembersComponentProps) => {
  const [searchTerm, setSearchTerm] = useState("");
  const { members, loading, error } = useFamilyMembers();

  // Функция для фильтрации членов семьи по имени
  const filteredMembers = members.filter((member) =>
    member?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div>Загрузка...</div>;
  if (error) return <div>Ошибка: {error}</div>;

  return (
    <FamilyMembersContainer>
      <SearchInput
        placeholder="Поиск по имени..."
        value={searchTerm}
        onChange={setSearchTerm}
      />
      {filteredMembers.map((member: FamilyMember) => (
        <FamilyMemberStyle
          key={member.id}
          onClick={() => onEdit(member.id?.toString() || null)}
        >
          <ImageMember src={member.photo_url || ""} />
          <MemberInfoBlock>
            <MemberName>{member.name}</MemberName>
            <MemberDate>{formatBirthday(member.birthday)}</MemberDate>
          </MemberInfoBlock>
        </FamilyMemberStyle>
      ))}
    </FamilyMembersContainer>
  );
};
