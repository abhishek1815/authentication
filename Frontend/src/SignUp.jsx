import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRightIcon,
  EyeIcon,
  EyeOffIcon,
  LockIcon,
  LogoMark,
  MailIcon,
  PinIcon,
  UserIcon,
} from "./Icons";
import { API_BASE_URL } from "./config";

function SignUp() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    city: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const navigate = useNavigate();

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
      const response = await fetch(`${API_BASE_URL}/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (data.success) {
        let token = data.token;

        // Fallback if backend is still running an older /signup without token
        if (!token) {
          const loginRes = await fetch(`${API_BASE_URL}/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              email: formData.email,
              password: formData.password,
            }),
          });
          const loginData = await loginRes.json();

          if (loginRes.ok && loginData.success && loginData.token) {
            token = loginData.token;
          }
        }

        if (token) {
          localStorage.setItem("token", token);
          navigate("/dash");
        } else {
          setError("Account created, but auto sign-in failed. Please sign in manually.");
        }
      } else {
        setError(data.message || "Could not create account.");
      }
    } catch (err) {
      console.log("Error:", err);
      setError("Unable to connect to server.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="page page-compact">
      <div className="container container-signup">
        <Link to="/" className="logo-link" aria-label="Home">
          <LogoMark />
        </Link>

        <h1 className="page-title">Create account</h1>
        <p className="page-subtitle">Enter your details to get started.</p>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        <form className="form" onSubmit={handleSubmit}>
          <div className="field-row">
            <div className="field">
              <label className="field-label" htmlFor="signup-name">
                Name
              </label>
              <div className="input-group">
                <span className="input-icon">
                  <UserIcon />
                </span>
                <input
                  id="signup-name"
                  className="input"
                  type="text"
                  name="name"
                  placeholder="Full name"
                  autoComplete="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="field">
              <label className="field-label" htmlFor="signup-city">
                City
              </label>
              <div className="input-group">
                <span className="input-icon">
                  <PinIcon />
                </span>
                <input
                  id="signup-city"
                  className="input"
                  type="text"
                  name="city"
                  placeholder="Your city"
                  autoComplete="address-level2"
                  value={formData.city}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
          </div>

          <div className="field">
            <label className="field-label" htmlFor="signup-email">
              Email
            </label>
            <div className="input-group">
              <span className="input-icon">
                <MailIcon />
              </span>
              <input
                id="signup-email"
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
            <label className="field-label" htmlFor="signup-password">
              Password
            </label>
            <div className="input-group">
              <span className="input-icon">
                <LockIcon />
              </span>
              <input
                id="signup-password"
                className="input input-password"
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Create a password"
                autoComplete="new-password"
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
            {isSubmitting ? "Creating account..." : "Sign up"}
            {!isSubmitting && <ArrowRightIcon />}
          </button>
        </form>

        <p className="footer-text">
          Already have an account?
          <Link to="/login">Sign in</Link>
        </p>
      </div>
    </main>
  );
}

export default SignUp;
