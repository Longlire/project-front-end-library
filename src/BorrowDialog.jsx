import { useState } from "react";

export default function BorrowDialog({ book, busy, onClose, onSubmit }) {
  const [days, setDays] = useState(14);
  const [error, setError] = useState("");

  if (!book) return null;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    const message = await onSubmit(Number(days));
    if (message) setError(message);
  };

  return (
    <div
      className="borrow-dialog-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !busy) onClose();
      }}
    >
      <section className="borrow-dialog" role="dialog" aria-modal="true" aria-labelledby="borrow-dialog-title">
        <span className="borrow-dialog-kicker">Reservation request</span>
        <h2 id="borrow-dialog-title">Borrow this book</h2>
        <p className="borrow-dialog-book">{book.titre}</p>
        <p className="borrow-dialog-description">
          Choose how many days you would like. Staff can approve your request or offer a shorter period.
        </p>

        <form onSubmit={handleSubmit}>
          <label className="borrow-dialog-label" htmlFor="requested-days">Requested duration</label>
          <div className="borrow-dialog-days">
            <input
              id="requested-days"
              type="number"
              min="1"
              max="60"
              value={days}
              onChange={(event) => setDays(event.target.value)}
              required
              autoFocus
            />
            <span>days</span>
          </div>
          <small className="borrow-dialog-help">You can request between 1 and 60 days. The final period is decided by staff.</small>

          {error && <div className="borrow-dialog-error" role="alert">{error}</div>}

          <div className="borrow-dialog-actions">
            <button className="borrow-dialog-cancel" type="button" disabled={busy} onClick={onClose}>Cancel</button>
            <button className="borrow-dialog-submit" type="submit" disabled={busy}>
              {busy ? "Sending request..." : "Send request"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
