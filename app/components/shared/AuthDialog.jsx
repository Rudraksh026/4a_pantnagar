"use client";

import { forwardRef, useImperativeHandle, useRef, useState } from "react";

const AuthDialog = forwardRef(function AuthDialog({ type }, dialogRef) {
  const internalRef = useRef(null);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const isRegistration = type === "reg";

  useImperativeHandle(dialogRef, () => ({
    open() {
      setError("");
      setStatus("");
      internalRef.current?.showModal();
    },
  }));

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const value = (name) => String(new FormData(form).get(name) || "").trim();
    const email = value("email");
    let message = "";

    if (isRegistration) {
      if (value("name").length < 2) message = "Enter your full name.";
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        message = "Enter a valid email address.";
      } else if (!value("batch")) message = "Select your graduation batch.";
      else if (!value("branch")) message = "Enter your branch.";
      else if (value("password").length < 8) message = "Password must be at least 8 characters.";
      else if (value("password") !== value("confirmPassword")) message = "Passwords do not match.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      message = "Enter a valid email address.";
    } else if (value("pw").length < 1) {
      message = "Enter your password.";
    }

    setError(message);
    if (message) return;

    setLoading(true);
    setError("");

    try {
      const endpoint = isRegistration ? "/api/auth/register" : "/api/auth/login";
      const body = isRegistration
        ? {
            name: value("name"),
            email,
            password: value("password"),
            phone: value("phone"),
            batch: Number(value("batch")),
            branch: value("branch"),
          }
        : { email, password: value("pw") };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Something went wrong");
        return;
      }

      if (isRegistration) {
        form.reset();
        setStatus(data.message);
      } else {
        window.location.href = data.redirectTo;
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <dialog
      ref={internalRef}
      aria-labelledby={isRegistration ? "regT" : "logT"}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      onClose={() => {
        setError("");
        setStatus("");
      }}
    >
      <h2 id={isRegistration ? "regT" : "logT"}>
        {isRegistration ? "Register as Alumni" : "Login"}
      </h2>
      <form noValidate onSubmit={submit}>
        {isRegistration ? (
          <>
            <label htmlFor="rn">Full name</label>
            <input id="rn" name="name" autoComplete="name" required />
            <label htmlFor="re">Email</label>
            <input id="re" name="email" type="email" autoComplete="email" required />
            <label htmlFor="rp">Phone</label>
            <input id="rp" name="phone" type="tel" autoComplete="tel" />
            <label htmlFor="rb">Graduation batch</label>
            <select id="rb" name="batch" defaultValue="" required>
              <option value="">Select year</option>
              {Array.from({ length: 67 }, (_, index) => 2026 - index).map((year) => (
                <option value={year} key={year}>{year}</option>
              ))}
            </select>
            <label htmlFor="rbr">Branch</label>
            <input id="rbr" name="branch" autoComplete="off" required />
            <label htmlFor="rpw">Password</label>
            <input id="rpw" name="password" type="password" autoComplete="new-password" required />
            <label htmlFor="rcp">Confirm password</label>
            <input id="rcp" name="confirmPassword" type="password" autoComplete="new-password" required />
          </>
        ) : (
          <>
            <label htmlFor="le">Email</label>
            <input id="le" name="email" type="email" autoComplete="email" required />
            <label htmlFor="lp">Password</label>
            <input id="lp" name="pw" type="password" autoComplete="current-password" required />
          </>
        )}
        <p className="err" role="alert">{error}</p>
        {status && <p className="ok">{status}</p>}
        <div className="actions">
          <button className="btn" type="submit" disabled={loading}>
            {loading ? "Please wait..." : isRegistration ? "Register" : "Login"}
          </button>
          <button
            className="xbtn"
            type="button"
            onClick={() => internalRef.current?.close()}
            disabled={loading}
          >
            Close
          </button>
        </div>
      </form>
    </dialog>
  );
});

export default AuthDialog;