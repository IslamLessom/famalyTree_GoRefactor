package main

import (
	"net/http"

	"github.com/labstack/echo/v4"
	echoMiddleware "github.com/labstack/echo/v4/middleware"

	"server/internal/authService"
	"server/internal/db"
	"server/internal/famalyService"
	"server/internal/handlers"
	"server/internal/middleware"
)

func main() {
	e := echo.New()

	database, err := db.InitDB()
	if err != nil {
		panic(err)
	}

	// Создаем тестовых пользователей (можно убрать после первого запуска)
	// createUsers() // Закомментируйте эту строку

	// Инициализация сервисов
	familyRepository := famalyService.NewFamalyRepository(database)
	familyService := famalyService.NewFamalyService(familyRepository)
	familyHandler := handlers.NewFamalyHandler(familyService)

	// Инициализация сервисов авторизации
	userRepository := authService.NewUserRepository(database)
	authService := authService.NewAuthService(userRepository)
	authHandler := handlers.NewAuthHandler(authService)

	// Middleware
	e.Use(echoMiddleware.CORSWithConfig(echoMiddleware.CORSConfig{
		AllowOrigins: []string{"http://localhost:5173", "http://localhost:5176", "http://localhost:3000", "http://127.0.0.1:5173", "http://127.0.0.1:5176"},
		AllowMethods: []string{http.MethodGet, http.MethodHead, http.MethodPut, http.MethodPatch, http.MethodPost, http.MethodDelete},
		AllowHeaders: []string{echo.HeaderOrigin, echo.HeaderContentType, echo.HeaderAccept, echo.HeaderAuthorization},
	}))
	e.Use(echoMiddleware.Logger())

	// Публичные эндпоинты (доступны всем)
	e.GET("/v1/family", familyHandler.GetAllFamaly) // Просмотр дерева для всех

	// Эндпоинты авторизации
	e.POST("/v1/auth/login", authHandler.Login)
	e.POST("/v1/auth/register", authHandler.Register)
	e.POST("/v1/auth/logout", authHandler.Logout)

	// Защищенные эндпоинты (требуют авторизации)
	protected := e.Group("/v1")
	protected.Use(middleware.AuthMiddleware("editor", authService)) // Передаем authService

	// Эндпоинты для работы с семьей (требуют роль editor или выше)
	protected.POST("/family", familyHandler.CreateFamaly)
	protected.PUT("/family/:id", familyHandler.UpdateFamaly)
	protected.DELETE("/family/:id", familyHandler.DeleteFamaly)
	protected.DELETE("/family", familyHandler.DeleteAllFamaly)

	// Эндпоинты для связей (требуют роль editor или выше)
	protected.POST("/relationships", familyHandler.CreateRelationship)
	protected.GET("/relationships/:memberId", familyHandler.GetRelationships)
	protected.DELETE("/relationships/:id", familyHandler.DeleteRelationship)

	// Эндпоинт для получения профиля пользователя
	protected.GET("/auth/profile", authHandler.GetProfile)
	protected.GET("/auth/user/:id", authHandler.GetUser)

	e.Start("localhost:8080")
}
