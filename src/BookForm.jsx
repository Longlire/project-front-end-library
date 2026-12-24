import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getBookImageUrl, handleBookImageError } from "./bookImage";
import { buildBookFormData } from "./bookFormUtils";
import "./book-form.css";

const emptyBook = {
  titre: "",
  image_path: "",
  auteur: "",
  isbn: "",
};

export default function BookForm({
  initialValues = emptyBook,
  onSubmit,
  submitLabel,
  submitting,
  message,
}) {
  const [book, setBook] = useState({ ...emptyBook, ...initialValues });
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");

  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  const updateField = (field, value) => {
    setBook((currentBook) => ({ ...currentBook, [field]: value }));
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0] || null;
    setImageFile(file);
    setPreviewUrl(file ? URL.createObjectURL(file) : "");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const formData = buildBookFormData(book, imageFile);
    const shouldReset = await onSubmit(formData);

    if (shouldReset) {
      setBook(emptyBook);
      setImageFile(null);
      setPreviewUrl("");
    }
  };

  const previewSource = previewUrl || (book.image_path ? getBookImageUrl(book.image_path) : "");

  return (
    <form className="book-form" encType="multipart/form-data" onSubmit={handleSubmit}>
      <div className="book-form-grid">
        <div className="book-form-field">
          <label htmlFor="book-title">Book title</label>
          <input
            id="book-title"
            name="titre"
            value={book.titre}
            onChange={(event) => updateField("titre", event.target.value)}
            placeholder="Enter the book title"
            required
          />
        </div>

        <div className="book-form-field">
          <label htmlFor="book-author">Author</label>
          <input
            id="book-author"
            name="auteur"
            value={book.auteur}
            onChange={(event) => updateField("auteur", event.target.value)}
            placeholder="Enter the author’s name"
            required
          />
        </div>

        <div className="book-form-field book-form-field-wide">
          <label htmlFor="book-image-upload">Upload cover image</label>
          <input
            id="book-image-upload"
            type="file"
            name="image"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleImageChange}
          />
          <small>Choose JPG, JPEG, PNG, or WebP up to 5 MB. Uploading a new file replaces the current cover.</small>
        </div>

        {previewSource && (
          <div className="book-preview-box book-form-field-wide">
            <img
              key={previewSource}
              src={previewSource}
              onError={handleBookImageError}
              alt="Cover preview"
            />
            <div>
              <strong>Image preview</strong>
              <span>{imageFile ? imageFile.name : "Current cover"}</span>
            </div>
          </div>
        )}

        <div className="book-form-field book-form-field-wide">
          <label htmlFor="book-image">Cover image URL or path (optional)</label>
          <input
            id="book-image"
            name="image_path"
            value={book.image_path}
            onChange={(event) => updateField("image_path", event.target.value)}
            placeholder="/covers/book-cover.jpg or https://example.com/cover.jpg"
          />
          <small>Use this instead of uploading a file, or leave it as the current image path.</small>
        </div>

        <div className="book-form-field book-form-field-wide">
          <label htmlFor="book-isbn">ISBN</label>
          <input
            id="book-isbn"
            name="isbn"
            value={book.isbn}
            onChange={(event) => updateField("isbn", event.target.value)}
            placeholder="978-1-62779-855-6"
            autoComplete="off"
          />
          <small>ISBN-10 or ISBN-13, with optional hyphens. Leave blank if unavailable.</small>
        </div>
      </div>

      {message?.text && (
        <div
          className={`book-form-message ${message.type === "success" ? "book-form-message-success" : "book-form-message-error"}`}
          role={message.type === "success" ? "status" : "alert"}
        >
          {message.text}
        </div>
      )}

      <div className="book-form-actions">
        <button className="book-form-submit" type="submit" disabled={submitting}>
          {submitting ? "Saving..." : submitLabel}
        </button>
        <Link className="book-form-cancel" to="/managebook">Cancel</Link>
      </div>
    </form>
  );
}
