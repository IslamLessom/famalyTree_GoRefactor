package db

import (
	"server/internal/famalyService"

	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

var db *gorm.DB

func InitDB() (*gorm.DB, error) {
	dsn := "host=localhost user=postgres password=postgres dbname=postgres port=5432 sslmode=disable"

	var err error

	db, err := gorm.Open(postgres.Open(dsn), &gorm.Config{})

	if err != nil {
		panic("config error db")
	}

	// Миграция таблиц
	db.AutoMigrate(&famalyService.FamilyMember{})
	db.AutoMigrate(&famalyService.FamilyRelationship{})
	db.AutoMigrate(&famalyService.User{})
	db.AutoMigrate(&famalyService.UserSession{})

	return db, nil
}
