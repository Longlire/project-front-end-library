const fieldNames = {
  titre: "Title",
  auteur: "Author",
  image: "Image",
  image_path: "Image path",
  isbn: "ISBN",
};

export function buildBookFormData(book, imageFile) {
  const data = new FormData();
  data.append("titre", book.titre || "");
  data.append("auteur", book.auteur || "");
  data.append("isbn", book.isbn || "");

  if (book.image_path) data.append("image_path", book.image_path);
  if (imageFile) data.append("image", imageFile);

  return data;
}

export function getBookErrorMessage(error, fallback) {
  const responseData = error.response?.data;
  const errors = responseData?.errors;

  if (errors && typeof errors === "object") {
    const messages = Object.entries(errors).map(([field, fieldErrors]) => {
      const label = fieldNames[field] || field;
      const details = Array.isArray(fieldErrors) ? fieldErrors.join(" ") : String(fieldErrors);
      return `${label}: ${details}`;
    });

    if (messages.length) return messages.join("\n");
  }

  if (typeof responseData?.message === "string") return responseData.message;
  if (error.response?.status) return `${fallback} (HTTP ${error.response.status}).`;
  if (error.message) return `${fallback}: ${error.message}`;
  return fallback;
}
