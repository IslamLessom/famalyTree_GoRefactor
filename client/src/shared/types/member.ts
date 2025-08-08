/**
 * Общие типы для членов семьи
 */

export interface Member {
  _id?: string;
  id?: number; // ID из backend
  name: string;
  birthday: string;
  date_of_death?: string | null;
  mother_id?: number | null;
  father_id?: number | null;
  spouse_id?: number | null;
  is_divorced?: boolean;
  gender?: string;
  photo_url?: string | null;
  biography?: string;
  achievements?: string;
  // Новые поля для детей
  lives_with_parents?: boolean;
  actual_parent_id?: number | null;
  actual_parent_name?: string | null;
  actual_parent_info?: string | null;
  created_at?: string;
  updated_at?: string;
  relationships?: any[];
  [key: string]: any;
}

export interface FamilyMember {
  _id?: string;
  id?: number; // ID из backend
  name: string;
  birthday: string;
  date_of_death?: string | null;
  mother_id?: number | null;
  father_id?: number | null;
  spouse_id?: number | null;
  is_divorced?: boolean;
  gender?: string;
  photo_url?: string | null;
  biography?: string;
  achievements?: string;
  // Новые поля для детей
  lives_with_parents?: boolean;
  actual_parent_id?: number | null;
  actual_parent_name?: string | null;
  actual_parent_info?: string | null;
  created_at?: string;
  updated_at?: string;
  relationships?: any[];
}

export interface CreatedFamilyMember {
  name: string;
  birthday: string;
  date_of_death?: string | null;
  mother_id?: number | null;
  father_id?: number | null;
  spouse_id?: number | null;
  is_divorced?: boolean;
  gender?: string;
  photo_url?: string | null;
  biography?: string;
  achievements?: string;
  lives_with_parents?: boolean;
  actual_parent_id?: number | null;
  actual_parent_name?: string | null;
  actual_parent_info?: string | null;
}

export interface Spouse {
  id: number;
  value: string | null;
  isDivorced: boolean;
}

export interface FamilyRelationship {
  id: number;
  member_id: number;
  related_id: number;
  type: string;
  is_divorced: boolean;
  created_at: string;
  updated_at: string;
}
