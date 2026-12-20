import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "./axois";
import BookForm from "./BookForm";

export default function UpdateBook() {
  const { id } = useParams();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  useEffect(() => {
    let ignore = false;

    api.get(`/books/${id}`)
      .then((response) => {
        if (ignore) return;
        const data = response.data.data;
        setBook({
          titre: data.titre || "",
          image_path: data.image_path || "",
          auteur: data.auteur || "",
          isbn: data.isbn ?? data.ISBN ?? "",
        });
      })
      .catch((error) => {
        if (!ignore) {
          setLoadError(error.response?.data?.message || "Unable to load this book.");
        }
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [id]);

  const handleUpdate = async (updatedBook) => {
    setSubmitting(true);
    setMessage({ type: "", text: "" });

    try {
      await api.put(`/books/${id}`, updatedBook);
      setMessage({ type: "success", text: "The book details were updated successfully." });
      return false;
    } catch (error) {
      const validationErrors = error.response?.data?.errors;
      const firstValidationError = validationErrors
        ? Object.values(validationErrors)[0]?.[0]
        : null;
      setMessage({
        type: "error",
        text: firstValidationError || error.response?.data?.message || "Unable to update this book.",
      });
      return false;
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <main className="book-form-page">
        <div className="book-form-status">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Loading book</span>
          </div>
          <p>Loading book details...</p>
        </div>
      </main>
    );
  }

  if (loadError) {
    return (
      <main className="book-form-page">
        <div className="book-form-status">
          <h1>Unable to open this book</h1>
          <p>{loadError}</p>
          <Link className="book-form-back" to="/home">Return to the catalogue</Link>
        </div>
      </main>
    );
  }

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
            <h1>Update book details</h1>
            <p>Review the current information and save any changes to the catalogue.</p>
          </div>
          <BookForm
            initialValues={book}
            onSubmit={handleUpdate}
            submitLabel="Save changes"
            submitting={submitting}
            message={message}
          />
        </section>
      </div>
    </main>
  );
}
