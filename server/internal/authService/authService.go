package authService

import (
	"crypto/rand"
	"encoding/hex"
	"time"

	"server/internal/famalyService"

	"golang.org/x/crypto/bcrypt"
)

type AuthService interface {
	Login(username, password string) (*famalyService.User, string, error)
	Register(username, email, password string) (*famalyService.User, error)
	ValidateToken(token string) (*famalyService.User, error)
	Logout(token string) error
	GetUserByID(userID uint) (*famalyService.User, error)
}

type authService struct {
	userRepo UserRepository
}

type UserRepository interface {
	GetUserByUsername(username string) (*famalyService.User, error)
	GetUserByEmail(email string) (*famalyService.User, error)
	CreateUser(user *famalyService.User) error
	GetUserByToken(token string) (*famalyService.User, error)
	DeleteSession(token string) error
	CreateSession(userID uint, token string, expiresAt time.Time) error
	GetUserByID(userID uint) (*famalyService.User, error)
}

func NewAuthService(userRepo UserRepository) AuthService {
	return &authService{userRepo: userRepo}
}

func (a *authService) Login(username, password string) (*famalyService.User, string, error) {
	// Получаем пользователя по имени пользователя
	user, err := a.userRepo.GetUserByUsername(username)
	if err != nil {
		return nil, "", err
	}

	// Проверяем пароль
	if !CheckPassword(password, user.Password) {
		return nil, "", ErrInvalidCredentials
	}

	// Проверяем, активен ли пользователь
	if !user.IsActive {
		return nil, "", ErrUserInactive
	}

	// Генерируем токен
	token, err := generateToken()
	if err != nil {
		return nil, "", err
	}

	// Создаем сессию
	expiresAt := time.Now().Add(24 * time.Hour) // Токен действителен 24 часа
	err = a.userRepo.CreateSession(user.ID, token, expiresAt)
	if err != nil {
		return nil, "", err
	}

	return user, token, nil
}

func (a *authService) Register(username, email, password string) (*famalyService.User, error) {
	// Проверяем, существует ли пользователь с таким именем
	existingUser, _ := a.userRepo.GetUserByUsername(username)
	if existingUser != nil {
		return nil, ErrUserExists
	}

	// Проверяем, существует ли пользователь с такой почтой
	existingUser, _ = a.userRepo.GetUserByEmail(email)
	if existingUser != nil {
		return nil, ErrEmailExists
	}

	// Хешируем пароль
	hashedPassword, err := HashPassword(password)
	if err != nil {
		return nil, err
	}

	// Создаем нового пользователя
	user := &famalyService.User{
		Username: username,
		Email:    email,
		Password: hashedPassword,
		Role:     "viewer", // По умолчанию роль viewer
		IsActive: true,
	}

	err = a.userRepo.CreateUser(user)
	if err != nil {
		return nil, err
	}

	return user, nil
}

func (a *authService) ValidateToken(token string) (*famalyService.User, error) {
	user, err := a.userRepo.GetUserByToken(token)
	if err != nil {
		return nil, err
	}

	// Проверяем, активен ли пользователь
	if !user.IsActive {
		return nil, ErrUserInactive
	}

	return user, nil
}

func (a *authService) Logout(token string) error {
	return a.userRepo.DeleteSession(token)
}

func (a *authService) GetUserByID(userID uint) (*famalyService.User, error) {
	return a.userRepo.GetUserByID(userID)
}

// Вспомогательные функции

func generateToken() (string, error) {
	bytes := make([]byte, 32)
	_, err := rand.Read(bytes)
	if err != nil {
		return "", err
	}
	return hex.EncodeToString(bytes), nil
}

// HashPassword хеширует пароль
func HashPassword(password string) (string, error) {
	bytes, err := bcrypt.GenerateFromPassword([]byte(password), 14)
	return string(bytes), err
}

// CheckPassword проверяет пароль
func CheckPassword(password, hash string) bool {
	err := bcrypt.CompareHashAndPassword([]byte(hash), []byte(password))
	return err == nil
}

// Ошибки
var (
	ErrInvalidCredentials = &AuthError{Message: "Invalid credentials"}
	ErrUserExists         = &AuthError{Message: "User already exists"}
	ErrEmailExists        = &AuthError{Message: "Email already exists"}
	ErrUserInactive       = &AuthError{Message: "User is inactive"}
)

type AuthError struct {
	Message string
}

func (e *AuthError) Error() string {
	return e.Message
}
