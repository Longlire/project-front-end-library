import { useState } from "react";
import { Link } from "react-router-dom";
import api from "./axois";
import BookForm from "./BookForm";
import { getBookErrorMessage } from "./bookFormUtils";

export default function AddBook() {
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  const handleAdd = async (formData) => {
    setSubmitting(true);
    setMessage({ type: "", text: "" });

    try {
      await api.post("/books", formData);
      setMessage({ type: "success", text: "The book and cover were added to the catalogue successfully." });
      return true;
    } catch (error) {
      setMessage({
        type: "error",
        text: getBookErrorMessage(error, "Unable to add this book."),
      });
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="book-form-page">
      <div className="book-form-shell">
        <Link className="book-form-back" to="/managebook">
          <span aria-hidden="true">←</span>
          Back to book management
        </Link>
        <section className="book-form-card">
          <div className="book-form-heading">
            <span className="book-form-kicker">Catalogue administration</span>
            <h1>Add a new book</h1>
            <p>Enter the book details below to make it available in the library catalogue.</p>
          </div>
          <BookForm
            onSubmit={handleAdd}
            submitLabel="Add book"
            submitting={submitting}
            message={message}
          />
        </section>
      </div>
    </main>
  );
}
