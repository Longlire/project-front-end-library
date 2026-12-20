import { useEffect, useState } from "react";
import api from "./axois";
import { addDaysIso, formatDate, getActionError, todayIso } from "./loanUtils";
import "./loans.css";

function bookTitle(record) {
  return record.ouvrage?.titre || `Book #${record.id_ouvrage}`;
}

function memberLabel(record) {
  const member = record.adherent;
  if (!member) return `Member #${record.id_adherent}`;
  return `${member.prenom || ""} ${member.nom || ""}`.trim();
}

export default function ManageLoans() {
  const [reservations, setReservations] = useState([]);
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [decisions, setDecisions] = useState({});
  const [busyAction, setBusyAction] = useState("");
  const [actionError, setActionError] = useState("");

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
      .catch((error) => {
        if (!ignore) {
          setLoadError(getActionError(error, "Unable to load loan management data."));
        }
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [reloadKey]);

  const refresh = () => {
    setLoading(true);
    setLoadError("");
    setReloadKey((key) => key + 1);
  };

  const decisionFor = (reservation) => decisions[reservation.id_reservation] || {
    days: reservation.duree_demandee || 14,
    reply: "",
    issueDate: todayIso(),
  };

  const updateDecision = (reservation, field, value) => {
    const id = reservation.id_reservation;
    setDecisions((current) => ({
      ...current,
      [id]: { ...decisionFor(reservation), ...current[id], [field]: value },
    }));
  };

  const runAction = async (key, request) => {
    setBusyAction(key);
    setActionError("");
    try {
      await request();
      refresh();
    } catch (error) {
      setActionError(getActionError(error, "The action could not be completed."));
    } finally {
      setBusyAction("");
    }
  };

  const approve = (reservation) => {
    const decision = decisionFor(reservation);
    return runAction(`approve-${reservation.id_reservation}`, () =>
      api.patch(`/reservations/${reservation.id_reservation}/confirmer`, {
        duree_approuvee: Number(decision.days),
        reponse_staff: decision.reply || null,
      })
    );
  };

  const reject = (reservation) => {
    const decision = decisionFor(reservation);
    return runAction(`reject-${reservation.id_reservation}`, () =>
      api.patch(`/reservations/${reservation.id_reservation}/annuler`, {
        reponse_staff: decision.reply || "This reservation was declined by staff.",
      })
    );
  };

  const issueLoan = (reservation) => {
    const decision = decisionFor(reservation);
    return runAction(`issue-${reservation.id_reservation}`, () =>
      api.post("/prets", {
        reservation_id: reservation.id_reservation,
        id_ouvrage: reservation.id_ouvrage,
        id_adherent: reservation.id_adherent,
        date_emprunt: decision.issueDate,
        duree_jours: reservation.duree_approuvee,
      })
    );
  };

  const returnLoan = (loan) => runAction(`return-${loan.id_pret}`, () =>
    api.post(`/prets/${loan.id_pret}/retour`, {})
  );

  if (loading) {
    return (
      <main className="loans-page">
        <div className="loans-loading">
          <div className="spinner-border" role="status" />
          <p>Loading reservations and loans...</p>
        </div>
      </main>
    );
  }

  const pending = reservations.filter((reservation) => reservation.statut === "en_attente");
  const approved = reservations.filter((reservation) => reservation.statut === "confirmee");
  const activeLoans = loans.filter((loan) => ["en_cours", "en_retard"].includes(loan.statut));

  return (
    <main className="loans-page">
      <section className="loans-hero">
        <div className="container">
          <span className="loans-eyebrow">Staff administration</span>
          <h1>Loan requests &amp; loans</h1>
          <p>Review requested durations, reply to members, issue books, and record returns.</p>
        </div>
      </section>

      <div className="container loans-content">
        {loadError && <div className="loans-error">{loadError}</div>}
        {actionError && <div className="loans-error">{actionError}</div>}

        <section className="loans-section">
          <div className="loans-section-heading">
            <h2>Pending requests</h2>
            <span>{pending.length}</span>
          </div>
          {pending.length === 0 && <p className="loans-empty">There are no pending requests.</p>}
          {pending.map((reservation) => {
            const decision = decisionFor(reservation);
            const busy = busyAction === `approve-${reservation.id_reservation}` || busyAction === `reject-${reservation.id_reservation}`;
            return (
              <article className="loans-card" key={reservation.id_reservation}>
                <div className="loans-card-main">
                  <div>
                    <h3>{bookTitle(reservation)}</h3>
                    <p>{memberLabel(reservation)}</p>
                    <div className="loans-meta">
                      <span>Requested: {reservation.duree_demandee || "Not specified"} days</span>
                      <span>Sent: {formatDate(reservation.date_reservation)}</span>
                    </div>
                  </div>
                  <span className="loans-status loans-status-pending">Pending</span>
                </div>
                <div className="loans-decision-grid">
                  <div className="loans-field">
                    <label htmlFor={`days-${reservation.id_reservation}`}>Approve days</label>
                    <input
                      id={`days-${reservation.id_reservation}`}
                      type="number"
                      min="1"
                      max="60"
                      value={decision.days}
                      onChange={(event) => updateDecision(reservation, "days", event.target.value)}
                    />
                  </div>
                  <div className="loans-field">
                    <label htmlFor={`reply-${reservation.id_reservation}`}>Reply to member</label>
                    <textarea
                      id={`reply-${reservation.id_reservation}`}
                      value={decision.reply}
                      onChange={(event) => updateDecision(reservation, "reply", event.target.value)}
                      placeholder="Optional note, for example: Approved for 14 days."
                    />
                  </div>
                </div>
                <div className="loans-actions">
                  <button className="loans-button loans-button-primary" type="button" disabled={busy} onClick={() => approve(reservation)}>
                    {busyAction === `approve-${reservation.id_reservation}` ? "Approving..." : "Approve"}
                  </button>
                  <button className="loans-button loans-button-danger" type="button" disabled={busy} onClick={() => reject(reservation)}>
                    {busyAction === `reject-${reservation.id_reservation}` ? "Declining..." : "Decline"}
                  </button>
                </div>
              </article>
            );
          })}
        </section>

        <section className="loans-section">
          <div className="loans-section-heading">
            <h2>Approved — ready to issue</h2>
            <span>{approved.length}</span>
          </div>
          {approved.length === 0 && <p className="loans-empty">No approved reservations are waiting to be issued.</p>}
          {approved.map((reservation) => {
            const decision = decisionFor(reservation);
            const duePreview = addDaysIso(decision.issueDate, reservation.duree_approuvee || 14);
            return (
              <article className="loans-card" key={reservation.id_reservation}>
                <div className="loans-card-main">
                  <div>
                    <h3>{bookTitle(reservation)}</h3>
                    <p>{memberLabel(reservation)}</p>
                    <div className="loans-meta">
                      <span>Approved for {reservation.duree_approuvee} days</span>
                      <span>Expected return: {formatDate(duePreview)}</span>
                    </div>
                    {reservation.reponse_staff && <div className="loans-reply">{reservation.reponse_staff}</div>}
                  </div>
                  <span className="loans-status loans-status-approved">Approved</span>
                </div>
                <div className="loans-actions">
                  <div className="loans-field loans-date-input">
                    <label htmlFor={`issue-date-${reservation.id_reservation}`}>Loan start date</label>
                    <input
                      id={`issue-date-${reservation.id_reservation}`}
                      type="date"
                      value={decision.issueDate}
                      onChange={(event) => updateDecision(reservation, "issueDate", event.target.value)}
                    />
                  </div>
                  <button
                    className="loans-button loans-button-primary"
                    type="button"
                    disabled={busyAction === `issue-${reservation.id_reservation}`}
                    onClick={() => issueLoan(reservation)}
                  >
                    {busyAction === `issue-${reservation.id_reservation}` ? "Issuing..." : "Issue book"}
                  </button>
                </div>
              </article>
            );
          })}
        </section>

        <section className="loans-section">
          <div className="loans-section-heading">
            <h2>Active loans</h2>
            <span>{activeLoans.length}</span>
          </div>
          {activeLoans.length === 0 && <p className="loans-empty">There are no active loans.</p>}
          {activeLoans.map((loan) => (
            <article className="loans-card" key={loan.id_pret}>
              <div className="loans-card-main">
                <div>
                  <h3>{bookTitle(loan)}</h3>
                  <p>{memberLabel(loan)}</p>
                  <div className="loans-meta">
                    <span>Start: {formatDate(loan.date_emprunt)}</span>
                    <span>Due: {formatDate(loan.date_retour_prevue)}</span>
                  </div>
                </div>
                <span className="loans-status loans-status-approved">{loan.statut === "en_retard" ? "Overdue" : "On loan"}</span>
              </div>
              <div className="loans-actions">
                <button
                  className="loans-button loans-button-secondary"
                  type="button"
                  disabled={busyAction === `return-${loan.id_pret}`}
                  onClick={() => returnLoan(loan)}
                >
                  {busyAction === `return-${loan.id_pret}` ? "Recording..." : "Record return"}
                </button>
              </div>
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}
