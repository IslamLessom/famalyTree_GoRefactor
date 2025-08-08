package main

import (
	"log"
	authRepo "server/internal/authService"
	"server/internal/db"
	"server/internal/famalyService"
)

func createUsers() {
	// Подключаемся к базе данных
	database, err := db.InitDB()
	if err != nil {
		log.Fatal("Failed to connect to database:", err)
	}

	// Создаем репозиторий пользователей
	userRepo := authRepo.NewUserRepository(database)

	// Создаем тестовых пользователей
	users := []struct {
		username string
		email    string
		password string
		role     string
	}{
		{"admin", "admin@example.com", "admin123", "admin"},
		{"editor", "editor@example.com", "editor123", "editor"},
		{"viewer", "viewer@example.com", "viewer123", "viewer"},
	}

	for _, userData := range users {
		// Хешируем пароль
		hashedPassword, err := authRepo.HashPassword(userData.password)
		if err != nil {
			log.Printf("Failed to hash password for %s: %v", userData.username, err)
			continue
		}

		// Создаем пользователя
		user := &famalyService.User{
			Username: userData.username,
			Email:    userData.email,
			Password: hashedPassword,
			Role:     userData.role,
			IsActive: true,
		}

		err = userRepo.CreateUser(user)
		if err != nil {
			log.Printf("Failed to create user %s: %v", userData.username, err)
		} else {
			log.Printf("Successfully created user: %s (role: %s)", userData.username, userData.role)
		}
	}

	log.Println("User creation completed!")
}
