import { useState } from "react";
import {
  FamilyMemberStyle,
  FamilyMembersContainer,
  ImageMember,
  MemberDate,
  MemberInfoBlock,
  MemberName,
  SearchInput,
} from "./FamalyMembers.styled";
import { FamilyMember } from "../../shared/types/member";
import { formatBirthday } from "../../shared/utils/dateUtils";
import { useFamilyMembers } from "../../shared/hooks/useFamilyMembers";

interface FamilyMembersComponentProps {
  onEdit: (_id: string | null) => void;
}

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
        type="text"
        placeholder="Поиск по имени..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />
      {filteredMembers.map((member: FamilyMember) => (
        <FamilyMemberStyle
          key={member._id}
          onClick={() => onEdit(member._id || null)}
        >
          <ImageMember src={member.photoUrl || ""} />
          <MemberInfoBlock>
            <MemberName>{member.name}</MemberName>
            <MemberDate>{formatBirthday(member.birthday)}</MemberDate>
          </MemberInfoBlock>
        </FamilyMemberStyle>
      ))}
    </FamilyMembersContainer>
  );
};
