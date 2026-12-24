import { useEffect, useRef, useState } from "react";
import api from "./axois";
import "./signup.css";

const emptyUser = {
  nom: "",
  prenom: "",
  email: "",
  password: "",
};

const fieldLabels = {
  nom: "Last name",
  prenom: "First name",
  email: "Email",
  password: "Password",
  image: "Image",
  statut: "Status",
  date_expiration: "Subscription expiry",
};

function getAccountError(error) {
  const data = error.response?.data;
  if (data?.errors && typeof data.errors === "object") {
    const messages = Object.entries(data.errors).map(([field, errors]) => {
      const label = fieldLabels[field] || field;
      const details = Array.isArray(errors) ? errors.join(" ") : String(errors);
      return `${label}: ${details}`;
    });
    if (messages.length) return messages.join("\n");
  }

  if (typeof data?.message === "string") return data.message;
  if (error.response?.status) return `Update failed (HTTP ${error.response.status}). Please try again.`;
  if (error.message) return `Update failed: ${error.message}`;
  return "Update failed. Please check your connection and try again.";
}

function getImageUrl(path) {
  if (!path) return "";
  if (/^https?:\/\//i.test(path)) return path;
  const baseUrl = api.defaults.baseURL.replace(/\/api\/?$/, "");
  return `${baseUrl}/storage/${path.replace(/^\/+/, "")}`;
}

export default function AccountUpdate() {
  const [user, setUser] = useState(emptyUser);
  const [imagePath, setImagePath] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [message, setMessage] = useState({ type: "", text: "" });
  const [loading, setLoading] = useState(false);
  const [profileLoading, setProfileLoading] = useState(true);
  const [userId, setUserId] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  useEffect(() => {
    let ignore = false;

    api.get("/me")
      .then((response) => {
        if (ignore) return;
        const profile = response.data.user;
        if (!profile.adherent) {
          setMessage({ type: "error", text: "This account does not have an adherent profile to edit." });
          return;
        }

        setUserId(profile.adherent.id_adherent);
        setUser({
          nom: profile.nom || "",
          prenom: profile.prenom || "",
          email: profile.email || "",
          password: "",
        });
        setImagePath(profile.adherent.image || "");
      })
      .catch((error) => {
        if (!ignore) setMessage({ type: "error", text: getAccountError(error) });
      })
      .finally(() => {
        if (!ignore) setProfileLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, []);

  const handleImageChange = (event) => {
    const file = event.target.files?.[0] || null;
    setImageFile(file);
    setPreviewUrl(file ? URL.createObjectURL(file) : "");
    setMessage({ type: "", text: "" });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!userId) return;

    setLoading(true);
    setMessage({ type: "", text: "" });

    const formData = new FormData();
    formData.append("_method", "PUT");
    formData.append("nom", user.nom);
    formData.append("prenom", user.prenom);
    formData.append("email", user.email);
    if (user.password) formData.append("password", user.password);
    if (imageFile) formData.append("image", imageFile);

    try {
      const response = await api.post(`/adherents/${userId}`, formData);
      const updated = response.data.data;
      setImagePath(updated?.image || imagePath);
      setImageFile(null);
      setPreviewUrl("");
      setUser((currentUser) => ({ ...currentUser, password: "" }));
      if (fileInputRef.current) fileInputRef.current.value = "";
      setMessage({ type: "success", text: response.data.message || "Your account was updated successfully." });
      window.dispatchEvent(new CustomEvent("account-updated", {
        detail: {
          image: updated?.image || imagePath,
          first_name: updated?.utilisateur?.prenom || user.prenom,
          last_name: updated?.utilisateur?.nom || user.nom,
          email: updated?.utilisateur?.email || user.email,
        },
      }));
    } catch (error) {
      setMessage({ type: "error", text: getAccountError(error) });
    } finally {
      setLoading(false);
    }
  };

  const previewSource = previewUrl || getImageUrl(imagePath);

  return (
    <main className="auth-page">
      <div className="auth-signup-layout">
        <img
          src="/free_palestine.jpeg"
          alt="Free Palestine illustration"
          className="auth-side-image"
        />
        <section className="auth-card auth-card-wide">
          <div className="auth-card-header">
            <span className="auth-card-icon" aria-hidden="true">F</span>
            <span className="auth-eyebrow">Account settings</span>
            <h1>Modify your account</h1>
            <p>Update your personal information or choose a new profile image.</p>
          </div>

          {profileLoading ? (
            <div className="loans-loading">
              <div className="spinner-border" role="status" />
              <p>Loading your profile...</p>
            </div>
          ) : (
            <form className="auth-form" onSubmit={handleSubmit}>
              <div className="account-image-box">
                {previewSource ? (
                  <img
                    key={previewSource}
                    src={previewSource}
                    alt="Profile preview"
                    className="account-image-preview"
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <span className="account-image-placeholder">No image</span>
                )}
                <div className="auth-field">
                  <label htmlFor="account-image">Profile image</label>
                  <input
                    id="account-image"
                    ref={fileInputRef}
                    type="file"
                    name="image"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageChange}
                  />
                  <small>JPG, JPEG, PNG, or WebP up to 2 MB. Leave empty to keep your current image.</small>
                </div>
              </div>

              <div className="row g-3">
                <div className="col-sm-6">
                  <div className="auth-field">
                    <label htmlFor="account-first-name">First name</label>
                    <input
                      id="account-first-name"
                      name="prenom"
                      value={user.prenom}
                      onChange={(event) => setUser({ ...user, prenom: event.target.value })}
                      autoComplete="given-name"
                      required
                    />
                  </div>
                </div>
                <div className="col-sm-6">
                  <div className="auth-field">
                    <label htmlFor="account-last-name">Last name</label>
                    <input
                      id="account-last-name"
                      name="nom"
                      value={user.nom}
                      onChange={(event) => setUser({ ...user, nom: event.target.value })}
                      autoComplete="family-name"
                      required
                    />
                  </div>
                </div>
                <div className="col-12">
                  <div className="auth-field">
                    <label htmlFor="account-email">Email address</label>
                    <input
                      id="account-email"
                      type="email"
                      name="email"
                      value={user.email}
                      onChange={(event) => setUser({ ...user, email: event.target.value })}
                      autoComplete="email"
                      required
                    />
                  </div>
                </div>
                <div className="col-12">
                  <div className="auth-field">
                    <label htmlFor="account-password">New password (optional)</label>
                    <input
                      id="account-password"
                      type="password"
                      name="password"
                      value={user.password}
                      onChange={(event) => setUser({ ...user, password: event.target.value })}
                      placeholder="Leave blank to keep your current password"
                      autoComplete="new-password"
                    />
                    <small>Minimum 6 characters. Only entered passwords are changed.</small>
                  </div>
                </div>
              </div>

              {message.text && (
                <div
                  className={`auth-message ${message.type === "success" ? "auth-message-success" : "auth-message-error"}`}
                  role={message.type === "success" ? "status" : "alert"}
                >
                  {message.text}
                </div>
              )}

              <button className="auth-submit" type="submit" disabled={loading || !userId}>
                {loading ? "Saving..." : "Save changes"}
              </button>
            </form>
          )}
        </section>
      </div>
    </main>
  );
}
