import { Link } from "react-router-dom";
import { ArrowRightIcon, LogoMark } from "./Icons";

function Home() {
  const isLoggedIn = Boolean(localStorage.getItem("token"));

  return (
    <main className="page">
      <div className="container">
        <Link to="/" className="logo-link" aria-label="Home">
          <LogoMark />
        </Link>

        <h1 className="page-title">Welcome</h1>
        <p className="page-subtitle">
          {isLoggedIn
            ? "You are signed in. Open your dashboard to view your profile."
            : "Sign in to your account or create a new one."}
        </p>

        <div className="btn-group">
          {isLoggedIn ? (
            <Link to="/dash" className="btn btn-primary">
              Go to dashboard
              <ArrowRightIcon />
            </Link>
          ) : (
            <>
              <Link to="/login" className="btn btn-primary">
                Sign in
                <ArrowRightIcon />
              </Link>
              <Link to="/signup" className="btn btn-secondary">
                Create an account
              </Link>
            </>
          )}
        </div>
      </div>
    </main>
  );
}

export default Home;