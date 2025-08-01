package main

import (
	"github.com/labstack/echo/v4"
	"github.com/labstack/echo/v4/middleware"

	"server/internal/db"
	"server/internal/famalyService"
	"server/internal/handlers"
)

func main() {
	e := echo.New()

	database, err := db.InitDB()
	if err != nil {
		panic(err)
	}

	familyRepository := famalyService.NewFamalyRepository(database)
	familyService := famalyService.NewFamalyService(familyRepository)
	familyHandler := handlers.NewFamalyHandler(familyService)
	e.Use(middleware.CORS())
	e.Use(middleware.Logger())

	e.GET("/v1/family", familyHandler.GetAllFamaly)
	e.POST("/v1/family", familyHandler.CreateFamaly)
	e.PUT("/v1/family/:id", familyHandler.UpdateFamaly)
	e.DELETE("/v1/family/:id", familyHandler.DeleteFamaly)
	e.DELETE("/v1/family", familyHandler.DeleteAllFamaly) // Удаление всех

	// Новые эндпоинты для связей
	e.POST("/v1/relationships", familyHandler.CreateRelationship)
	e.GET("/v1/relationships/:memberId", familyHandler.GetRelationships)
	e.DELETE("/v1/relationships/:id", familyHandler.DeleteRelationship)

	e.Start("localhost:8080")
}
