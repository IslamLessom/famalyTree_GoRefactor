/**
 * Общие типы для членов семьи
 */

export interface Member {
  _id?: string;
  id?: string; // Добавляем поддержку id из backend
  name: string;
  birthday: string | Date;
  dateOfDeath?: string | Date | null;
  mother?: string | null;
  father?: string | null;
  spouseId?: string | null;
  isDivorced?: boolean;
  photoUrl?: string | null;
  // Новые поля для детей (поддержка как camelCase, так и snake_case)
  livesWithParents?: boolean; // Живет ли с родителями из этой пары
  lives_with_parents?: boolean; // snake_case версия с сервера
  actualParentId?: string | null; // ID настоящего родителя, с которым живет
  actual_parent_id?: string | null; // snake_case версия с сервера
  actualParentName?: string | null; // Имя настоящего родителя
  actual_parent_name?: string | null; // snake_case версия с сервера
  actualParentInfo?: string | null; // Дополнительная информация о родителе
  actual_parent_info?: string | null; // snake_case версия с сервера
  [key: string]: any;
}

export interface FamilyMember {
  _id?: string;
  id?: string; // Добавляем поддержку id из backend
  name: string;
  birthday: string;
  dateOfDeath?: string | null;
  mother?: string | null;
  father?: string | null;
  spouseId?: string | null;
  isDivorced?: boolean;
  photoUrl?: string | null;
  // Новые поля для детей (поддержка как camelCase, так и snake_case)
  livesWithParents?: boolean; // Живет ли с родителями из этой пары
  lives_with_parents?: boolean; // snake_case версия с сервера
  actualParentId?: string | null; // ID настоящего родителя, с которым живет
  actual_parent_id?: string | null; // snake_case версия с сервера
  actualParentName?: string | null; // Имя настоящего родителя
  actual_parent_name?: string | null; // snake_case версия с сервера
  actualParentInfo?: string | null; // Дополнительная информация о родителе
  actual_parent_info?: string | null; // snake_case версия с сервера
}

export interface CreatedFamilyMember {
  name: string;
  birthDate: string;
  dateOfDeath?: string | null;
  mother?: string | null;
  father?: string | null;
  photoUrl?: string | null;
}

export interface Spouse {
  id: number;
  value: string | null;
  isDivorced: boolean;
}
