package middleware

import (
	"net/http"
	"strings"

	"server/internal/authService"

	"github.com/labstack/echo/v4"
)

// Константы для ролей
const (
	RoleViewer = "viewer"
	RoleEditor = "editor"
	RoleAdmin  = "admin"
)

// Claims для JWT токена
type Claims struct {
	UserID uint   `json:"user_id"`
	Role   string `json:"role"`
}

// AuthMiddleware проверяет авторизацию пользователя
func AuthMiddleware(requiredRole string, authSvc authService.AuthService) echo.MiddlewareFunc {
	return func(next echo.HandlerFunc) echo.HandlerFunc {
		return func(c echo.Context) error {
			// Получаем токен из заголовка Authorization
			authHeader := c.Request().Header.Get("Authorization")
			if authHeader == "" {
				return c.JSON(http.StatusUnauthorized, map[string]string{
					"error": "Authorization header required",
				})
			}

			// Проверяем формат "Bearer <token>"
			tokenParts := strings.Split(authHeader, " ")
			if len(tokenParts) != 2 || tokenParts[0] != "Bearer" {
				return c.JSON(http.StatusUnauthorized, map[string]string{
					"error": "Invalid authorization header format",
				})
			}

			token := tokenParts[1]

			// Проверяем токен через AuthService
			user, err := authSvc.ValidateToken(token)
			if err != nil {
				return c.JSON(http.StatusUnauthorized, map[string]string{
					"error": "Invalid token",
				})
			}

			// Проверяем роль пользователя
			if !hasRequiredRole(user.Role, requiredRole) {
				return c.JSON(http.StatusForbidden, map[string]string{
					"error": "Insufficient permissions",
				})
			}

			// Добавляем информацию о пользователе в контекст
			c.Set("user_id", user.ID)
			c.Set("user_role", user.Role)

			return next(c)
		}
	}
}

// GuestMiddleware позволяет гостям просматривать дерево
func GuestMiddleware() echo.MiddlewareFunc {
	return func(next echo.HandlerFunc) echo.HandlerFunc {
		return func(c echo.Context) error {
			// Гости могут только просматривать
			c.Set("user_role", RoleViewer)
			return next(c)
		}
	}
}

// hasRequiredRole проверяет, есть ли у пользователя требуемая роль
func hasRequiredRole(userRole, requiredRole string) bool {
	roleHierarchy := map[string]int{
		RoleViewer: 1,
		RoleEditor: 2,
		RoleAdmin:  3,
	}

	userLevel := roleHierarchy[userRole]
	requiredLevel := roleHierarchy[requiredRole]

	return userLevel >= requiredLevel
}
