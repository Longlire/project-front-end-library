export function formatDate(value) {
  if (!value) return "Not set";
  const datePart = String(value).slice(0, 10);
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(`${datePart}T00:00:00`));
}

export function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

export function addDaysIso(dateString, days) {
  const date = new Date(`${dateString}T00:00:00`);
  date.setDate(date.getDate() + Number(days));
  return date.toISOString().slice(0, 10);
}

export function getActionError(error, fallback) {
  const validationErrors = error.response?.data?.errors;
  const firstError = validationErrors ? Object.values(validationErrors)[0]?.[0] : null;
  return firstError || error.response?.data?.message || fallback;
}
