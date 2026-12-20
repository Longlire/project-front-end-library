import { useEffect, useState } from "react";
import api from "./axois";
import { formatDate, getActionError, todayIso } from "./loanUtils";
import "./loans.css";

function statusDetails(status) {
  switch (status) {
    case "en_attente":
      return { label: "Pending review", className: "loans-status-pending" };
    case "confirmee":
      return { label: "Approved", className: "loans-status-approved" };
    case "completee":
      return { label: "Issued", className: "loans-status-issued" };
    default:
      return { label: "Declined", className: "loans-status-declined" };
  }
}

export default function Replay() {
  const [reservations, setReservations] = useState([]);
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [cancellingId, setCancellingId] = useState(null);

  useEffect(() => {
    let ignore = false;

    Promise.all([
      api.get("/reservations", { params: { per_page: 100 } }),
      api.get("/prets", { params: { per_page: 100 } }),
    ])
      .then(([reservationResponse, loanResponse]) => {
        if (!ignore) {
          setReservations(reservationResponse.data.data || []);
          setLoans(loanResponse.data.data || []);
        }
      })
      .catch((err) => {
        if (!ignore) setError(getActionError(err, "Unable to load your borrowing activity."));
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [reloadKey]);

  const cancelReservation = async (reservation) => {
    setCancellingId(reservation.id_reservation);
    setError("");
    try {
      await api.patch(`/reservations/${reservation.id_reservation}/annuler`, {});
      setReloadKey((key) => key + 1);
    } catch (err) {
      setError(getActionError(err, "Unable to cancel this reservation."));
    } finally {
      setCancellingId(null);
    }
  };

  if (loading) {
    return (
      <main className="loans-page">
        <div className="loans-loading">
          <div className="spinner-border" role="status" />
          <p>Loading your borrowing activity...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="loans-page">
      <section className="loans-hero">
        <div className="container">
          <span className="loans-eyebrow">My library</span>
          <h1>My reservations &amp; loans</h1>
          <p>Follow your requests, read staff replies, and check your return deadlines.</p>
        </div>
      </section>

      <div className="container loans-content">
        {error && <div className="loans-error">{error}</div>}

        <section className="loans-section">
          <div className="loans-section-heading">
            <h2>My reservation requests</h2>
            <span>{reservations.length}</span>
          </div>
          {reservations.length === 0 && <p className="loans-empty">You have no reservation requests yet.</p>}
          {reservations.map((reservation) => {
            const status = statusDetails(reservation.statut);
            return (
              <article className="loans-card" key={reservation.id_reservation}>
                <div className="loans-card-main">
                  <div>
                    <h3>{reservation.ouvrage?.titre || `Book #${reservation.id_ouvrage}`}</h3>
                    <p>Requested on {formatDate(reservation.date_reservation)}</p>
                    <div className="loans-meta">
                      <span>Requested: {reservation.duree_demandee || "Not specified"} days</span>
                      {reservation.duree_approuvee && <span>Approved: {reservation.duree_approuvee} days</span>}
                    </div>
                  </div>
                  <span className={`loans-status ${status.className}`}>{status.label}</span>
                </div>
                {reservation.reponse_staff && <div className="loans-reply">{reservation.reponse_staff}</div>}
                {reservation.statut === "en_attente" && (
                  <div className="loans-actions">
                    <button
                      className="loans-button loans-button-danger"
                      type="button"
                      disabled={cancellingId === reservation.id_reservation}
                      onClick={() => cancelReservation(reservation)}
                    >
                      {cancellingId === reservation.id_reservation ? "Cancelling..." : "Cancel request"}
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </section>

        <section className="loans-section">
          <div className="loans-section-heading">
            <h2>My loans</h2>
            <span>{loans.length}</span>
          </div>
          {loans.length === 0 && <p className="loans-empty">You do not have any loans yet.</p>}
          {loans.map((loan) => {
            const overdue = loan.statut === "en_cours" && loan.date_retour_prevue < todayIso();
            return (
              <article className="loans-card" key={loan.id_pret}>
                <div className="loans-card-main">
                  <div>
                    <h3>{loan.ouvrage?.titre || `Book #${loan.id_ouvrage}`}</h3>
                    <p>{loan.statut === "rendu" || loan.statut === "retourne" ? "Returned" : "On loan"}</p>
                    <div className="loans-meta">
                      <span>Borrowed: {formatDate(loan.date_emprunt)}</span>
                      <span>Due: {formatDate(loan.date_retour_prevue)}</span>
                      {loan.date_retour_effective && <span>Returned: {formatDate(loan.date_retour_effective)}</span>}
                    </div>
                  </div>
                  <span className={`loans-status ${overdue ? "loans-status-declined" : "loans-status-approved"}`}>
                    {overdue ? "Overdue" : loan.statut === "en_cours" ? "On loan" : "Returned"}
                  </span>
                </div>
              </article>
            );
          })}
        </section>
      </div>
    </main>
  );
}
