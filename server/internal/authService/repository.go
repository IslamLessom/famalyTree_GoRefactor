package authService

import (
	"time"

	"server/internal/famalyService"

	"gorm.io/gorm"
)

type userRepository struct {
	db *gorm.DB
}

func NewUserRepository(db *gorm.DB) UserRepository {
	return &userRepository{db: db}
}

func (r *userRepository) GetUserByUsername(username string) (*famalyService.User, error) {
	var user famalyService.User
	err := r.db.Where("username = ?", username).First(&user).Error
	if err != nil {
		return nil, err
	}
	return &user, nil
}

func (r *userRepository) GetUserByEmail(email string) (*famalyService.User, error) {
	var user famalyService.User
	err := r.db.Where("email = ?", email).First(&user).Error
	if err != nil {
		return nil, err
	}
	return &user, nil
}

func (r *userRepository) CreateUser(user *famalyService.User) error {
	return r.db.Create(user).Error
}

func (r *userRepository) GetUserByToken(token string) (*famalyService.User, error) {
	var session famalyService.UserSession
	err := r.db.Where("token = ? AND expires_at > ?", token, time.Now()).First(&session).Error
	if err != nil {
		return nil, err
	}

	var user famalyService.User
	err = r.db.Where("id = ?", session.UserID).First(&user).Error
	if err != nil {
		return nil, err
	}

	return &user, nil
}

func (r *userRepository) DeleteSession(token string) error {
	return r.db.Where("token = ?", token).Delete(&famalyService.UserSession{}).Error
}

func (r *userRepository) CreateSession(userID uint, token string, expiresAt time.Time) error {
	session := &famalyService.UserSession{
		UserID:    userID,
		Token:     token,
		ExpiresAt: expiresAt,
	}
	return r.db.Create(session).Error
}

func (r *userRepository) GetUserByID(userID uint) (*famalyService.User, error) {
	var user famalyService.User
	err := r.db.Where("id = ?", userID).First(&user).Error
	if err != nil {
		return nil, err
	}
	return &user, nil
}
