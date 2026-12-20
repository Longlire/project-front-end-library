import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "./axois";
import { getBookImageUrl, handleBookImageError } from "./bookImage";
import "./book.css";

export default function Book() {
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const { id } = useParams();

  useEffect(() => {
    let ignore = false;

    api.get(`/books/${id}`)
      .then((response) => {
        if (!ignore) setBook(response.data.data);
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
   
  if (loading) {
    return (
      <main className="book-detail-page">
        <div className="book-detail-state">
          <div className="spinner-border" role="status">
            <span className="visually-hidden">Loading book details</span>
          </div>
          <p>Loading book details...</p>
        </div>
      </main>
    );
  }

  if (loadError || !book) {
    return (
      <main className="book-detail-page">
        <div className="book-detail-state">
          <span>Book unavailable</span>
          <h1>We could not open this title.</h1>
          <p>{loadError || "The requested book does not exist."}</p>
          <Link className="book-detail-state-link" to="/home">Return to the catalogue</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="book-detail-page">
      <div className="container book-detail-container">
        <Link className="book-detail-back" to="/home">
          <span aria-hidden="true">←</span>
          Back to all books
        </Link>

        <article className="book-detail-card">
          <div className="row g-0">
            <div className="col-lg-5">
              <div className="book-detail-cover">
                <img
                  src={getBookImageUrl(book.image_path)}
                  onError={handleBookImageError}
                  alt={`Cover of ${book.titre}`}
                />
                <span>Falasteen Library collection</span>
              </div>
            </div>

            <div className="col-lg-7">
              <div className="book-detail-content">
                <span className="book-detail-kicker">Book details · Catalogue #{book.id}</span>
                <h1>{book.titre}</h1>
                <p className="book-detail-author">Written by <strong>{book.auteur || "Unknown author"}</strong></p>

                <div className="book-detail-rule" />

                <dl className="book-detail-meta">
                  <div>
                    <dt>Author</dt>
                    <dd>{book.auteur || "Not provided"}</dd>
                  </div>
                  <div>
                    <dt>ISBN</dt>
                    <dd>{book.ISBN || book.isbn || "Not provided"}</dd>
                  </div>
                  <div>
                    <dt>Catalogue number</dt>
                    <dd>FL-{String(book.id).padStart(4, "0")}</dd>
                  </div>
                  <div>
                    <dt>Collection</dt>
                    <dd>General library collection</dd>
                  </div>
                </dl>

                <div className="book-detail-note">
                  <strong>Interested in this book?</strong>
                  <p>Visit the library desk for availability and borrowing assistance. Our team can also help you discover related titles.</p>
                </div>

                <Link className="book-detail-catalogue-link" to="/home">
                  Continue exploring
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          </div>
        </article>
      </div>
    </main>
  );
}
