import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import api from "./axois";
import { getBookImageUrl, handleBookImageError } from "./bookImage";
import { getActionError } from "./loanUtils";
import BorrowDialog from "./BorrowDialog";
import "./home.css";

export default function Home() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState(null);
  const [borrowingId, setBorrowingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [borrowDialogBook, setBorrowDialogBook] = useState(null);
  const [notice, setNotice] = useState({ bookId: null, type: "", text: "" });
  const [name,setName] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    let ignore = false;

    api.get("/books", { params: { per_page: 100 } })
      .then((response) => {
        if (!ignore) setBooks(response.data.data || []);
      })
      .catch((error) => {
        if (!ignore) {
          setLoadError(error.response?.data?.message || "Unable to load the library catalogue.");
        }
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [reloadKey]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    let ignore = false;

    api.get("/me")
      .then((response) => {
        if (!ignore) setRole(response.data.user.role);
        setName(response.data.user.nom);
      })
      .catch(() => {
        if (!ignore) {
          localStorage.removeItem("token");
          setRole(null);
        }
      });

    return () => {
      ignore = true;
    };
  }, [location.pathname]);

  const openBorrowDialog = (book) => {
    setBorrowDialogBook(book);
    setNotice({ bookId: null, type: "", text: "" });
  };

  const submitReservation = async (days) => {
    if (!borrowDialogBook) return "Please select a book.";
    const bookId = borrowDialogBook.id;
    setBorrowingId(bookId);
    setNotice({ bookId: null, type: "", text: "" });

    try {
      const response = await api.post("/reservations", {
        id_ouvrage: bookId,
        duree_demandee: days,
      });
      setBooks((currentBooks) => currentBooks.map((book) =>
        book.id === bookId
          ? { ...book, available: false, my_reservation: response.data.data }
          : book
      ));
      setBorrowDialogBook(null);
      setNotice({
        bookId,
        type: "success",
        text: response.data.message || "Your reservation request has been sent.",
      });
      return null;
    } catch (error) {
      if (error.response?.status === 401) {
        navigate("/login");
      }
      return getActionError(error, "Unable to submit this reservation.");
    } finally {
      setBorrowingId(null);
    }
  };

  const handleDelete = async (bookId) => {
    if (!window.confirm("Delete this book from the catalogue?")) return;

    setDeletingId(bookId);
    setNotice({ bookId: null, type: "", text: "" });

    try {
      await api.delete(`/books/${bookId}`);
      setBooks((currentBooks) => currentBooks.filter((book) => book.id !== bookId));
    } catch (error) {
      setNotice({
        bookId,
        type: "error",
        text: error.response?.data?.message || "Unable to delete this book.",
      });
    } finally {
      setDeletingId(null);
    }
  }; 
  const retryLoading = () => {
    setLoading(true);
    setLoadError("");
    setReloadKey((key) => key + 1);
  };

  const isStaff = role === "admin" || role === "bibliothecaire";
  const normalizedSearch = search.trim().toLowerCase();
  const filteredBooks = books.filter((book) =>
    `${book.titre || ""} ${book.auteur || ""} ${book.ISBN || book.isbn || ""}`
      .toLowerCase()
      .includes(normalizedSearch)
  );

  return (
    <main className="home-page">
      <section className="home-hero">
        <div className="container">
          <div className="row align-items-end g-4">
            <div className="col-lg-8">
              <span className="home-eyebrow">Falasteen Library catalogue</span>
              {role && (<h1>Hello {name},</h1>) }
              <h1>Discover stories worth keeping.</h1>
              <p>Explore books, find new perspectives, and reserve your next read.</p>
            </div>
            <div className="col-lg-4">
              <label className="home-search">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-4-4" />
                </svg>
                <input
                  type="search"
                  placeholder="Search title, author, or ISBN..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  aria-label="Search the catalogue"
                />
              </label>
            </div>
          </div>
        </div>
      </section>

      <section className="container home-catalogue">
        <div className="home-catalogue-heading">
          <div>
            <span>Browse the collection</span>
            <h2>Find your next book</h2>
          </div>
          {!loading && !loadError && (
            <p>{filteredBooks.length} {filteredBooks.length === 1 ? "title" : "titles"}</p>
          )}
        </div>

        {loading ? (
          <div className="home-state">
            <div className="spinner-border" role="status">
              <span className="visually-hidden">Loading books</span>
            </div>
            <p>Opening the catalogue...</p>
          </div>
        ) : loadError ? (
          <div className="home-state">
            <span>Catalogue unavailable</span>
            <h3>We could not load the books.</h3>
            <p>{loadError}</p>
            <button className="home-state-button" type="button" onClick={retryLoading}>Try again</button>
          </div>
        ) : filteredBooks.length === 0 ? (
          <div className="home-state">
            <span>No matching books</span>
            <h3>Try another search.</h3>
            <p>No title, author, or ISBN matches “{search}”.</p>
            <button className="home-state-button" type="button" onClick={() => setSearch("")}>Clear search</button>
          </div>
        ) : (
          <div className="row g-4">
            {filteredBooks.map((book) => (
              <div className="col-sm-6 col-lg-4 col-xl-3" key={book.id}>
                <article className="library-book-card">
                  <Link className="book-cover-link" to={`/home/${book.id}`} aria-label={`View ${book.titre}`}>
                    <div className="book-cover-frame">
                      <img
                        src={getBookImageUrl(book.image_path)}
                        onError={handleBookImageError}
                        alt={`Cover of ${book.titre}`}
                        className="book-cover-image"
                        loading="lazy"
                      />
                      <div className="book-cover-overlay">
                        <span>View details</span>
                      </div>
                    </div>
                  </Link>

                  <div className="library-book-body">
                    <div className="book-card-meta">
                      <span>Library collection</span>
                      <span>#{book.id}</span>
                    </div>
                    <h2>{book.titre}</h2>
                    <p className="book-card-author">By {book.auteur || "Unknown author"}</p>

                    <div className="book-card-actions">
                      {!isStaff && (
                        <button
                          className="borrow-button"
                          type="button"
                          disabled={book.available === false}
                          onClick={() => openBorrowDialog(book)}
                        >
                          <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M6 4h12v16l-6-4-6 4z" />
                          </svg>
                          {book.my_reservation?.statut === "en_attente"
                            ? "Pending"
                            : book.my_reservation?.statut === "confirmee"
                              ? "Approved"
                              : book.available === false
                                ? "Reserved"
                                : "Borrow"}
                        </button>
                      )}
                      <Link className="book-details-link" to={`/home/${book.id}`}>
                        Details <span aria-hidden="true">→</span>
                      </Link>
                    </div>

                    {book.my_reservation && (
                      <div className={`book-reservation-status ${book.my_reservation.statut === "confirmee" ? "book-reservation-approved" : "book-reservation-pending"}`}>
                        <strong>
                          {book.my_reservation.statut === "confirmee"
                            ? `Approved for ${book.my_reservation.duree_approuvee} days`
                            : "Waiting for staff approval"}
                        </strong>
                        {book.my_reservation.reponse_staff && <span>{book.my_reservation.reponse_staff}</span>}
                      </div>
                    )}

                    {isStaff && (
                      <div className="book-admin-actions">
                        <Link className="btn btn-sm book-update-button" to={`/updatebook/${book.id}`}>Update</Link>
                        <button
                          className="btn btn-sm book-delete-button"
                          type="button"
                          disabled={deletingId === book.id}
                          onClick={() => handleDelete(book.id)}
                        >
                          {deletingId === book.id ? "Deleting..." : "Delete"}
                        </button>
                      </div>
                    )}

                    {notice.bookId === book.id && (
                      <div className={`book-card-notice ${notice.type === "success" ? "book-card-notice-success" : "book-card-notice-error"}`} role="status">
                        {notice.text}
                      </div>
                    )}
                  </div>
                </article>
              </div>
            ))}
          </div>
        )}
      </section>
      <BorrowDialog
        book={borrowDialogBook}
        busy={borrowingId !== null}
        onClose={() => setBorrowDialogBook(null)}
        onSubmit={submitReservation}
      />
    </main>
  );
}
