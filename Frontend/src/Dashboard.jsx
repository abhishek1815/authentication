import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  CheckCircleIcon,
  GlobeIcon,
  LogoMark,
  LogoutIcon,
  MailIcon,
  PhoneIcon,
  PinIcon,
  UserIcon,
} from "./Icons";
import { API_BASE_URL } from "./config";

const EMPTY_FORM = {
  name: "",
  email: "",
  phone: "",
  city: "",
  state: "",
  postcode: "",
  country: "",
  bio: "",
};

const EDITABLE_KEYS = ["name", "phone", "city", "state", "postcode", "country", "bio"];

function getInitials(name) {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function toFormValues(user) {
  return {
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    city: user?.city || "",
    state: user?.state || "",
    postcode: user?.postcode || "",
    country: user?.country || "",
    bio: user?.bio || "",
  };
}

function formatLocation(user) {
  const parts = [user?.city, user?.state, user?.country].filter((v) => v?.trim());
  return parts.length ? parts.join(", ") : "Add your location";
}

function Dashboard() {
  const [user, setUser] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [status, setStatus] = useState({ type: "", message: "" });
  const [isSaving, setIsSaving] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    async function getProfile() {
      const token = localStorage.getItem("token");

      try {
        const res = await fetch(`${API_BASE_URL}/profile`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await res.json();

        if (res.ok) {
          setUser(data.user);
          setFormData(toFormValues(data.user));
        } else {
          localStorage.removeItem("token");
          navigate("/login");
        }
      } catch (err) {
        console.log("Error:", err);
        setLoadError("Unable to load your profile. Please make sure the server is running.");
      } finally {
        setLoading(false);
      }
    }

    getProfile();
  }, [navigate]);

  const hasChanges = Boolean(
    user &&
      EDITABLE_KEYS.some(
        (key) => formData[key].trim() !== (user[key] || "").trim()
      )
  );

  function handleChange(e) {
    const { name, value } = e.target;
    if (status.message) setStatus({ type: "", message: "" });
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  function handleReset() {
    if (!user) return;
    setFormData(toFormValues(user));
    setStatus({ type: "", message: "" });
  }

  async function handleSave(e) {
    e.preventDefault();
    setStatus({ type: "", message: "" });
    setIsSaving(true);

    const token = localStorage.getItem("token");

    try {
      const res = await fetch(`${API_BASE_URL}/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: formData.name,
          phone: formData.phone,
          city: formData.city,
          state: formData.state,
          postcode: formData.postcode,
          country: formData.country,
          bio: formData.bio,
        }),
      });

      const data = await res.json();

      if (res.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
        return;
      }

      if (res.ok && data.success) {
        setUser(data.user);
        setFormData(toFormValues(data.user));
        setStatus({ type: "success", message: "Saved" });
      } else {
        setStatus({
          type: "error",
          message: data.message || "Could not update profile.",
        });
      }
    } catch (err) {
      console.log("Error:", err);
      setStatus({
        type: "error",
        message: "Unable to connect to server.",
      });
    } finally {
      setIsSaving(false);
    }
  }

  function handleLogout() {
    localStorage.removeItem("token");
    navigate("/login");
  }

  return (
    <div className="dash-page">
      <header className="dash-topbar">
        <div className="dash-topbar-inner">
          <Link to="/" className="dash-brand" aria-label="Home">
            <LogoMark />
            <span>Quad AI</span>
          </Link>

          <button
            type="button"
            className="btn btn-secondary btn-compact btn-logout"
            onClick={handleLogout}
          >
            <LogoutIcon />
            Log out
          </button>
        </div>
      </header>

      <main className="dash-main">
        {loading ? (
          <div className="dash-card dash-state">Loading your profile...</div>
        ) : loadError ? (
          <div className="dash-card dash-state dash-state-error">
            {loadError}
          </div>
        ) : (
          user && (
            <div className="dash-layout">
              <aside className="dash-summary">
                <div className="dash-cover" aria-hidden="true" />
                <div className="dash-summary-body">
                  <div className="dash-avatar-lg" aria-hidden="true">
                    {getInitials(user.name)}
                  </div>

                  <h1 className="dash-summary-name">{user.name}</h1>
                  {user.bio?.trim() && (
                    <p className="dash-summary-bio">{user.bio}</p>
                  )}

                  <div className="dash-meta-list">
                    <div className="dash-meta-item">
                      <span className="dash-meta-icon">
                        <MailIcon />
                      </span>
                      <span className="dash-meta-text">{user.email}</span>
                    </div>

                    <div className="dash-meta-item">
                      <span className="dash-meta-icon">
                        <PinIcon />
                      </span>
                      <span className="dash-meta-text">
                        {formatLocation(user)}
                      </span>
                    </div>

                    {user.phone?.trim() && (
                      <div className="dash-meta-item">
                        <span className="dash-meta-icon">
                          <PhoneIcon />
                        </span>
                        <span className="dash-meta-text">{user.phone}</span>
                      </div>
                    )}
                  </div>

                  <span className="dash-status">
                    <span className="dash-status-dot" aria-hidden="true" />
                    Active session
                  </span>
                </div>
              </aside>

              <section className="dash-form-panel">
                <div className="dash-panel-head">
                  <div>
                    <h2 className="dash-panel-tab">Profile details</h2>
                  </div>
                  <p className="dash-panel-hint">
                    Update your info below
                  </p>
                </div>

                <form className="dash-form" onSubmit={handleSave}>
                  <div className="dash-group">
                    <span className="dash-group-title">Personal</span>
                    <div className="dash-form-grid">
                      <div className="field">
                        <label className="field-label" htmlFor="dash-name">
                          Full name
                        </label>
                        <div className="input-group">
                          <span className="input-icon">
                            <UserIcon />
                          </span>
                          <input
                            id="dash-name"
                            className="dash-input dash-input-icon"
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                          />
                        </div>
                      </div>

                      <div className="field">
                        <label className="field-label" htmlFor="dash-email">
                          Email address
                        </label>
                        <div className="input-group">
                          <span className="input-icon">
                            <MailIcon />
                          </span>
                          <input
                            id="dash-email"
                            className="dash-input dash-input-icon dash-input-readonly"
                            type="email"
                            name="email"
                            value={formData.email}
                            readOnly
                            disabled
                          />
                        </div>
                      </div>

                      <div className="field">
                        <label className="field-label" htmlFor="dash-phone">
                          Phone number
                        </label>
                        <div className="input-group">
                          <span className="input-icon">
                            <PhoneIcon />
                          </span>
                          <input
                            id="dash-phone"
                            className="dash-input dash-input-icon"
                            type="tel"
                            name="phone"
                            placeholder="Add phone number"
                            value={formData.phone}
                            onChange={handleChange}
                          />
                        </div>
                      </div>

                      <div className="field">
                        <label className="field-label" htmlFor="dash-bio">
                          Bio
                        </label>
                        <input
                          id="dash-bio"
                          className="dash-input"
                          type="text"
                          name="bio"
                          placeholder="Short intro about you"
                          value={formData.bio}
                          onChange={handleChange}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="dash-group dash-group-divided">
                    <span className="dash-group-title">Location</span>
                    <div className="dash-form-grid">
                      <div className="field">
                        <label className="field-label" htmlFor="dash-city">
                          City
                        </label>
                        <div className="input-group">
                          <span className="input-icon">
                            <PinIcon />
                          </span>
                          <input
                            id="dash-city"
                            className="dash-input dash-input-icon"
                            type="text"
                            name="city"
                            value={formData.city}
                            onChange={handleChange}
                            required
                          />
                        </div>
                      </div>

                      <div className="field">
                        <label className="field-label" htmlFor="dash-state">
                          State
                        </label>
                        <input
                          id="dash-state"
                          className="dash-input"
                          type="text"
                          name="state"
                          placeholder="Add state"
                          value={formData.state}
                          onChange={handleChange}
                        />
                      </div>

                      <div className="field">
                        <label className="field-label" htmlFor="dash-postcode">
                          Postcode
                        </label>
                        <input
                          id="dash-postcode"
                          className="dash-input"
                          type="text"
                          name="postcode"
                          placeholder="Add postcode"
                          value={formData.postcode}
                          onChange={handleChange}
                        />
                      </div>

                      <div className="field">
                        <label className="field-label" htmlFor="dash-country">
                          Country
                        </label>
                        <div className="input-group">
                          <span className="input-icon">
                            <GlobeIcon />
                          </span>
                          <input
                            id="dash-country"
                            className="dash-input dash-input-icon"
                            type="text"
                            name="country"
                            placeholder="Add country"
                            value={formData.country}
                            onChange={handleChange}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="dash-form-actions">
                    <button
                      type="submit"
                      className="btn btn-primary btn-compact"
                      disabled={isSaving || !hasChanges}
                    >
                      {isSaving ? "Saving..." : "Update profile"}
                    </button>

                    {hasChanges && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-compact"
                        onClick={handleReset}
                        disabled={isSaving}
                      >
                        Cancel
                      </button>
                    )}

                    {status.message && (
                      <span
                        className={`dash-inline-status ${
                          status.type === "success"
                            ? "dash-inline-success"
                            : "dash-inline-error"
                        }`}
                        role={status.type === "success" ? "status" : "alert"}
                      >
                        {status.type === "success" && <CheckCircleIcon />}
                        {status.message}
                      </span>
                    )}
                  </div>
                </form>
              </section>
            </div>
          )
        )}
      </main>
    </div>
  );
}

export default Dashboard;
