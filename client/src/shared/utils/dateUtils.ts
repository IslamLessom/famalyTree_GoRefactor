/**
 * Утилиты для работы с датами
 */

export const formatBirthday = (date: string | Date | null): string => {
  if (!date) return "";

  try {
    return new Date(date)
      .toLocaleDateString("ru-RU", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      })
      .replace(/\//g, ".");
  } catch {
    return "";
  }
};

export const formatDateOfDeath = (date: string | Date | null): string => {
  if (!date) return "";

  try {
    return new Date(date)
      .toLocaleDateString("ru-RU", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      })
      .replace(/\//g, ".");
  } catch {
    return "";
  }
};

export const formatDateToISO = (date: string | Date): string => {
  try {
    return new Date(date).toISOString();
  } catch {
    return "";
  }
};
