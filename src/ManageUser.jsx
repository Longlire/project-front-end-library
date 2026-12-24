import { useEffect, useState } from "react";
import api from "./axois";
import "./user.css";

const statusLabels = {
  actif: "Active",
  inactif: "Inactive",
  suspendu: "Suspended",
  expire: "Expired",
};

function formatDate(date) {
  if (!date) return "Not provided";

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(`${date}T00:00:00`));
}

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [feedback, setFeedback] = useState("");
  const [userToDelete, setUserToDelete] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let ignore = false;

    api.get("/adherents", { params: { per_page: 100 } })
      .then((response) => {
        if (!ignore) setUsers(response.data.data || []);
      })
      .catch((error) => {
        if (!ignore) {
          setLoadError(error.response?.data?.message || "Unable to load library members.");
        }
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [reloadKey]);

  const normalizedSearch = search.trim().toLowerCase();
  const filteredUsers = users.filter((user) => {
    const matchesSearch = `${user.prenom || ""} ${user.nom || ""} ${user.matricule || ""} ${user.utilisateur?.email || ""}`
      .toLowerCase()
      .includes(normalizedSearch);
    const matchesStatus = statusFilter === "all" || user.statut === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const activeUsers = users.filter((user) => user.statut === "actif").length;
  const totalLoans = users.reduce((total, user) => total + (user.prets_count || 0), 0);

  const openDeleteConfirmation = (user) => {
    setDeleteError("");
    setUserToDelete(user);
  };

  const handleDelete = async () => {
    if (!userToDelete) return;

    setDeleting(true);
    setDeleteError("");
    setFeedback("");

    try {
      const response = await api.delete(`/adherents/${userToDelete.id_adherent}`);
      setUsers((currentUsers) =>
        currentUsers.filter((user) => user.id_adherent !== userToDelete.id_adherent)
      );
      setFeedback(response.data.message || "The member was deleted successfully.");
      setUserToDelete(null);
    } catch (error) {
      setDeleteError(error.response?.data?.message || "Unable to delete this member.");
    } finally {
      setDeleting(false);
    }
  };

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("all");
  };

  const retryLoading = () => {
    setLoading(true);
    setLoadError("");
    setReloadKey((key) => key + 1);
  };
  const toggleStatus = async (id) => {
  const user = users.find(u => u.id_utilisateur === id);
  const newStatut = user.statut === "actif" ? "suspendu" : "actif";

  try {
    await api.put(`/adherents/${id}`, { statut: newStatut });

    // Then update local state so the UI reflects it instantly
    setUsers(prev =>
      prev.map(u =>
        u.id_adherent === id ? { ...u, statut: newStatut } : u
      )
    );
  } catch (error) {
    setFeedback(error.response?.data?.message || "Unable to update status.");
  }
};

  return (
    <main className="users-page">
      <section className="users-hero">
        <div className="container">
          <span className="users-eyebrow">Administration</span>
          <h1>Member management</h1>
          <p>View membership details, monitor reader activity, and manage library accounts.</p>
        </div>
      </section>

      <div className="container users-content">
        <section className="row g-3 users-stats" aria-label="Member statistics">
          <div className="col-md-4">
            <article className="users-stat-card">
              <span>Total members</span>
              <strong>{loading ? "—" : users.length}</strong>
              <small>Registered reader profiles</small>
            </article>
          </div>
          <div className="col-md-4">
            <article className="users-stat-card">
              <span>Active memberships</span>
              <strong>{loading ? "—" : activeUsers}</strong>
              <small>Members currently in good standing</small>
            </article>
          </div>
          <div className="col-md-4">
            <article className="users-stat-card">
              <span>Recorded loans</span>
              <strong>{loading ? "—" : totalLoans}</strong>
              <small>Loans across all listed members</small>
            </article>
          </div>
        </section>

        <section className="users-panel">
          <div className="users-panel-heading">
            <div>
              <h2>Library members</h2>
              <p>{filteredUsers.length} of {users.length} members displayed</p>
            </div>
            <div className="users-controls">
              <label className="users-search">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-4-4" />
                </svg>
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search name, email, or ID..."
                  aria-label="Search members"
                />
              </label>
              <label className="users-filter">
                <span className="visually-hidden">Filter by membership status</span>
                <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
                  <option value="all">All statuses</option>
                  <option value="actif">Active</option>
                  <option value="inactif">Inactive</option>
                  <option value="suspendu">Suspended</option>
                  <option value="expire">Expired</option>
                </select>
              </label>
            </div>
          </div>

          {feedback && (
            <div className="alert alert-success users-feedback" role="status">
              <span>{feedback}</span>
              <button type="button" aria-label="Dismiss message" onClick={() => setFeedback("")}>×</button>
            </div>
          )}

          {loading ? (
            <div className="users-state">
              <div className="spinner-border" role="status">
                <span className="visually-hidden">Loading members</span>
              </div>
              <p>Loading library members...</p>
            </div>
          ) : loadError ? (
            <div className="users-state users-error-state">
              <span>Unable to load members</span>
              <h3>Something went wrong.</h3>
              <p>{loadError}</p>
              <button className="btn users-retry-button" onClick={retryLoading}>
                Try again
              </button>
            </div>
          ) : users.length === 0 ? (
            <div className="users-state">
              <span>No members yet</span>
              <h3>The member list is empty.</h3>
              <p>Registered library members will appear here.</p>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="users-state">
              <span>No matching members</span>
              <h3>Try adjusting your Search.</h3>
              <p>No member matches the current search and status selection.</p>
              <button className="btn users-retry-button" onClick={clearFilters}>Clear filters</button>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="users-table">
                <thead>
                  <tr>
                    <th>Member</th>
                    <th>Contact</th>
                    <th>Membership</th>
                    <th>Activity</th>
                    <th>Status</th>
                    <th><span className="visually-hidden">Actions</span></th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((user) => {
                    const status = statusLabels[user.statut] ? user.statut : "unknown";
                    const initials = `${user.prenom?.charAt(0) || ""}${user.nom?.charAt(0) || ""}`.toUpperCase() || "U";

                    return (
                      <tr key={user.id_utilisateur}>
                        <td>
                          <div className="member-identity">
                            <span className="member-avatar">{initials}</span>
                            <div>
                              <strong>{user.prenom} {user.nom}</strong>
                              <span>{user.matricule || `Member #${user.id_adherent}`}</span>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div className="member-contact">
                            <span>{user.utilisateur?.email || "No email provided"}</span>
                            <small>{user.telephone || "No phone number"}</small>
                          </div>
                        </td>
                        <td>
                          <div className="member-membership">
                            <span>Expires {formatDate(user.date_expiration)}</span>
                            <small>Joined {formatDate(user.date_inscription)}</small>
                          </div>
                        </td>
                        <td>
                          <div className="member-activity">
                            <span><strong>{user.prets_count || 0}</strong> loans</span>
                            <span><strong>{user.reservations_count || 0}</strong> reservations</span>
                          </div>
                        </td>
                        <td>
                          
                          <span className={`member-status member-status-${status}`} onClick={() => toggleStatus(user.id_utilisateur)}>
                            {statusLabels[status] || "Unknown"}
                          </span>
                         
                        </td>
                        <td className="text-end">
                          <button
                            className="member-delete-button"
                            type="button"
                            onClick={() => openDeleteConfirmation(user)}
                            aria-label={`Delete ${user.prenom} ${user.nom}`}
                            title="Delete member"
                          >
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                              <path d="M4 7h16M9 7V4h6v3m-9 0 1 13h10l1-13M10 11v5m4-5v5" />
                            </svg>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {userToDelete && (
        <div
          className="delete-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !deleting) setUserToDelete(null);
          }}
        >
          <div className="delete-modal" role="dialog" aria-modal="true" aria-labelledby="delete-user-title">
            <div className="delete-modal-icon">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 7h16M9 7V4h6v3m-9 0 1 13h10l1-13M10 11v5m4-5v5" />
              </svg>
            </div>
            <h2 id="delete-user-title">Remove this member?</h2>
            <p>
              You are about to delete <strong>{userToDelete.prenom} {userToDelete.nom}</strong>.
              This action will also remove the linked reader account.
            </p>
            <small>Members with active or late loans cannot be deleted.</small>
            {deleteError && <div className="alert alert-danger" role="alert">{deleteError}</div>}
            <div className="delete-modal-actions">
              <button
                className="btn delete-cancel-button"
                type="button"
                disabled={deleting}
                onClick={() => setUserToDelete(null)}
                autoFocus
              >
                Cancel
              </button>
              <button
                className="btn delete-confirm-button"
                type="button"
                disabled={deleting}
                onClick={handleDelete}
              >
                {deleting ? "Deleting..." : "Delete member"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
