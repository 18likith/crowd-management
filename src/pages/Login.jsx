
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { Eye, EyeOff } from "lucide-react";

import { loginUser } from "../services/authService";
import "../styles/login.css";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const loginMutation = useMutation({
    mutationFn: loginUser,

    onSuccess: (data) => {
      if (!data?.token) {
        throw new Error("Authentication token was not returned.");
      }

      localStorage.setItem("token", data.token);
      navigate("/dashboard", { replace: true });
    },
  });

  const handleSubmit = (event) => {
    event.preventDefault();

    loginMutation.mutate({
      email: email.trim(),
      password,
    });
  };

  const errorMessage =
    loginMutation.error?.response?.status === 401
      ? "Invalid email or password."
      : loginMutation.isError
        ? "Unable to sign in. Please try again."
        : "";

  
return (
  <main className="login-page">
    {/* Left Welcome Section */}
    <section className="login-welcome">
      <div className="welcome-content">
        <span className="welcome-label">CROWD INTELLIGENCE</span>

        <h1>
          Welcome to the
          <br />
          Crowd Management System
        </h1>

        <p>
          Monitor, analyze and manage real-time crowd insights.
          Make smarter decisions with powerful analytics and live
          occupancy monitoring.
        </p>

        <div className="welcome-features">
          <div className="welcome-feature">
            <span className="feature-dot" />
            Real-time crowd monitoring
          </div>

          <div className="welcome-feature">
            <span className="feature-dot" />
            Intelligent occupancy analytics
          </div>

          <div className="welcome-feature">
            <span className="feature-dot" />
            Live alerts and insights
          </div>
        </div>
      </div>
    </section>

    {/* Right Login Section */}
    <section className="login-panel">
      <form className="login-card" onSubmit={handleSubmit}>

        <div className="login-card-body">
          <h2>Welcome Back</h2>

          <p className="login-subtitle">
            Sign in to your Crowd Management account
          </p>

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="username"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>

            <div className="password-input">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword((current) => !current)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {errorMessage && (
            <p className="login-error" role="alert">
              {errorMessage}
            </p>
          )}

          <button
            className="login-submit"
            type="submit"
            disabled={loginMutation.isPending}
          >
            {loginMutation.isPending ? "Signing in..." : "Sign In"}
          </button>

          <p className="login-footer">
            Secure access to your crowd analytics dashboard
          </p>
        </div>
      </form>
    </section>
  </main>
);

}

export default Login;
