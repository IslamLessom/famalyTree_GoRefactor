package handlers

import (
	"bytes"
	"fmt"
	"io"
	"net/http"
	"server/internal/famalyService"
	"strconv"

	"github.com/labstack/echo/v4"
)

type FamalyHandler struct {
	service famalyService.FamalyService
}

func NewFamalyHandler(service famalyService.FamalyService) *FamalyHandler {
	return &FamalyHandler{service: service}
}

func (h *FamalyHandler) GetAllFamaly(c echo.Context) error {
	member, err := h.service.GetAllFamaly()
	if err != nil {
		return c.JSON(http.StatusInternalServerError, map[string]string{"error": "failed to connect"})
	}

	// Отладочная информация
	fmt.Printf("Returning %d family members\n", len(member))
	for i, m := range member {
		fmt.Printf("Member %d: ID=%d, Name=%s, SpouseID=%v, MotherID=%v, FatherID=%v, IsDivorced=%v\n",
			i, m.ID, m.Name, m.SpouseID, m.MotherID, m.FatherID, m.IsDivorced)
	}

	return c.JSON(http.StatusOK, member)
}

func (h *FamalyHandler) CreateFamaly(c echo.Context) error {
	var member famalyService.FamilyMember

	if err := c.Bind(&member); err != nil {
		return c.JSON(http.StatusBadRequest, err.Error())
	}
	created, err := h.service.CreateFamaly(&member)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, err.Error())
	}
	return c.JSON(http.StatusCreated, created)
}

func (h *FamalyHandler) UpdateFamaly(c echo.Context) error {
	id := c.Param("id")

	// Получаем существующего члена семьи
	existingMember, err := h.service.GetFamaly(id)
	if err != nil {
		return c.JSON(http.StatusNotFound, map[string]string{"error": "member not found"})
	}

	// Читаем сырые данные запроса для отладки
	bodyBytes, err := io.ReadAll(c.Request().Body)
	if err == nil {
		fmt.Printf("Raw request body: %s\n", string(bodyBytes))
		// Восстанавливаем тело запроса для дальнейшего использования
		c.Request().Body = io.NopCloser(bytes.NewBuffer(bodyBytes))
	}

	// Привязываем новые данные к существующему члену
	var updateData famalyService.FamilyMember
	if err := c.Bind(&updateData); err != nil {
		return c.JSON(http.StatusBadRequest, err.Error())
	}

	// Отладочная информация
	fmt.Printf("Updating member %s with data: %+v\n", id, updateData)

	// Обновляем только измененные поля, сохраняя существующие связи
	if updateData.Name != "" {
		existingMember.Name = updateData.Name
	}
	if updateData.Birthday != "" {
		existingMember.Birthday = updateData.Birthday
	}
	if updateData.DateOfDeath != nil {
		existingMember.DateOfDeath = updateData.DateOfDeath
	}
	// Обновляем поля связей только если они переданы в запросе
	if updateData.MotherID != nil {
		existingMember.MotherID = updateData.MotherID
	}
	if updateData.FatherID != nil {
		existingMember.FatherID = updateData.FatherID
	}
	if updateData.SpouseID != nil {
		existingMember.SpouseID = updateData.SpouseID
	}
	// Обновляем IsDivorced всегда, так как это boolean поле
	existingMember.IsDivorced = updateData.IsDivorced
	if updateData.PhotoURL != "" {
		existingMember.PhotoURL = updateData.PhotoURL
	}
	if updateData.Biography != "" {
		existingMember.Biography = updateData.Biography
	}
	if updateData.Achievements != "" {
		existingMember.Achievements = updateData.Achievements
	}

	// Обновляем новые поля для детей
	existingMember.LivesWithParents = updateData.LivesWithParents
	if updateData.ActualParentID != nil {
		existingMember.ActualParentID = updateData.ActualParentID
	}
	if updateData.ActualParentName != "" {
		existingMember.ActualParentName = updateData.ActualParentName
	}
	if updateData.ActualParentInfo != "" {
		existingMember.ActualParentInfo = updateData.ActualParentInfo
	}

	// Устанавливаем ID для обновления
	idUint, _ := strconv.ParseUint(id, 10, 32)
	existingMember.ID = uint(idUint)

	fmt.Printf("Final member data: %+v\n", existingMember)

	err = h.service.UpdateFamaly(id, &existingMember)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, err.Error())
	}
	return c.JSON(http.StatusOK, existingMember)
}

func (h *FamalyHandler) DeleteFamaly(c echo.Context) error {
	id := c.Param("id")
	err := h.service.DeleteFamaly(id)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, err.Error())
	}
	return c.NoContent(http.StatusNoContent)
}

func (h *FamalyHandler) DeleteAllFamaly(c echo.Context) error {
	err := h.service.DeleteAllFamaly()
	if err != nil {
		return c.JSON(http.StatusInternalServerError, err.Error())
	}
	return c.JSON(http.StatusOK, map[string]string{"message": "All family members deleted successfully"})
}

func (h *FamalyHandler) CreateRelationship(c echo.Context) error {
	var relationship famalyService.FamilyRelationship

	if err := c.Bind(&relationship); err != nil {
		return c.JSON(http.StatusBadRequest, err.Error())
	}

	err := h.service.CreateRelationship(&relationship)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, err.Error())
	}
	return c.JSON(http.StatusCreated, relationship)
}

func (h *FamalyHandler) GetRelationships(c echo.Context) error {
	memberID := c.Param("memberId")

	relationships, err := h.service.GetRelationships(memberID)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, err.Error())
	}
	return c.JSON(http.StatusOK, relationships)
}

func (h *FamalyHandler) DeleteRelationship(c echo.Context) error {
	id := c.Param("id")
	err := h.service.DeleteRelationship(id)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, err.Error())
	}
	return c.NoContent(http.StatusNoContent)
}
