import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowRightIcon,
  EyeIcon,
  EyeOffIcon,
  LockIcon,
  LogoMark,
  MailIcon,
} from "./Icons";
import { API_BASE_URL } from "./config";

function Login() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const successMessage = location.state?.message || "";

  function handleChange(e) {
    const { name, value } = e.target;
    if (error) setError("");
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const res = await fetch(`${API_BASE_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (data.success) {
        localStorage.setItem("token", data.token);
        navigate("/dash");
      } else {
        setError(data.message || "Invalid email or password.");
      }
    } catch (err) {
      console.log("Error:", err);
      setError("Unable to connect to server.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="page">
      <div className="container">
        <Link to="/" className="logo-link" aria-label="Home">
          <LogoMark />
        </Link>

        <h1 className="page-title">Welcome back</h1>
        <p className="page-subtitle">Sign in to access your dashboard.</p>

        {successMessage && !error && (
          <div className="alert alert-success" role="status">
            {successMessage}
          </div>
        )}

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        <form className="form" onSubmit={handleSubmit}>
          <div className="field">
            <label className="field-label" htmlFor="login-email">
              Email
            </label>
            <div className="input-group">
              <span className="input-icon">
                <MailIcon />
              </span>
              <input
                id="login-email"
                className="input"
                type="email"
                name="email"
                placeholder="you@example.com"
                autoComplete="email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="field">
            <label className="field-label" htmlFor="login-password">
              Password
            </label>
            <div className="input-group">
              <span className="input-icon">
                <LockIcon />
              </span>
              <input
                id="login-password"
                className="input input-password"
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Enter your password"
                autoComplete="current-password"
                value={formData.password}
                onChange={handleChange}
                required
              />
              <button
                type="button"
                className="icon-btn"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeIcon /> : <EyeOffIcon />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Signing in..." : "Sign in"}
            {!isSubmitting && <ArrowRightIcon />}
          </button>
        </form>

        <p className="footer-text">
          No account?
          <Link to="/signup">Create an account</Link>
        </p>
      </div>
    </main>
  );
}

export default Login;
