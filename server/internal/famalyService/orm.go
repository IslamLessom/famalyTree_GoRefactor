package famalyService

import (
	"time"
)

// Модель для связей между членами семьи
type FamilyRelationship struct {
	ID         uint      `json:"id" gorm:"primaryKey"`
	MemberID   uint      `json:"member_id" gorm:"not null"`
	RelatedID  uint      `json:"related_id" gorm:"not null"`
	Type       string    `json:"type" gorm:"not null"` // "spouse", "former_spouse", "mother", "father"
	IsDivorced bool      `json:"is_divorced" gorm:"default:false"`
	CreatedAt  time.Time `json:"created_at"`
	UpdatedAt  time.Time `json:"updated_at"`
}

type FamilyMember struct {
	ID          uint    `json:"id" gorm:"primaryKey"`
	Name        string  `json:"name" gorm:"not null"`
	Birthday    string  `json:"birthday"`
	DateOfDeath *string `json:"date_of_death"`

	// Связи
	MotherID *uint `json:"mother_id" gorm:"column:mother_id"`
	FatherID *uint `json:"father_id" gorm:"column:father_id"`
	SpouseID *uint `json:"spouse_id" gorm:"column:spouse_id"`

	// Дополнительная информация
	IsDivorced   bool   `json:"is_divorced"`
	Gender       string `json:"gender"`
	PhotoURL     string `json:"photo_url"`
	Biography    string `json:"biography"`
	Achievements string `json:"achievements"`

	// Новые поля для детей
	LivesWithParents bool   `json:"lives_with_parents" gorm:"default:true"`
	ActualParentID   *uint  `json:"actual_parent_id"`
	ActualParentName string `json:"actual_parent_name"`
	ActualParentInfo string `json:"actual_parent_info"`

	// Системные поля
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`

	// Связи через отдельную таблицу
	Relationships []FamilyRelationship `json:"relationships" gorm:"foreignKey:MemberID"`
}

// Модель для пользователей системы
type User struct {
	ID        uint      `json:"id" gorm:"primaryKey"`
	Username  string    `json:"username" gorm:"unique;not null"`
	Email     string    `json:"email" gorm:"unique;not null"`
	Password  string    `json:"-" gorm:"not null"`            // Не отправляем пароль в JSON
	Role      string    `json:"role" gorm:"default:'viewer'"` // viewer, editor, admin
	IsActive  bool      `json:"is_active" gorm:"default:true"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

// Модель для сессий пользователей
type UserSession struct {
	ID        uint      `json:"id" gorm:"primaryKey"`
	UserID    uint      `json:"user_id" gorm:"not null"`
	Token     string    `json:"token" gorm:"unique;not null"`
	ExpiresAt time.Time `json:"expires_at" gorm:"not null"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}
