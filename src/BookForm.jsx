import { useState } from "react";
import { Link } from "react-router-dom";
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

  const updateField = (field, value) => {
    setBook((currentBook) => ({ ...currentBook, [field]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const shouldReset = await onSubmit(book);
    if (shouldReset) setBook(emptyBook);
  };

  return (
    <form className="book-form" onSubmit={handleSubmit}>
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
          <label htmlFor="book-image">Cover image path</label>
          <input
            id="book-image"
            name="image_path"
            value={book.image_path}
            onChange={(event) => updateField("image_path", event.target.value)}
            placeholder="images/book-cover.jpg"
            required
          />
          <small>Use a local image path or a full image URL.</small>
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
