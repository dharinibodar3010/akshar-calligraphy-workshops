
import { useState } from "react";
import { useRouter } from "next/router";
import { signInWithPopup } from "firebase/auth";
import { auth, provider } from "../lib/firebase";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const router = useRouter();
  const { user, checkingAuth } = useAuth();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleGoogleLogin() {
    setError("");
    setLoading(true);

    try {
      await signInWithPopup(auth, provider);
      router.push("/");
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }

  if (checkingAuth) {
    return <main className="container">Checking login...</main>;
  }

  if (user) {
    return (
      <main className="container">
        <h2>You are already signed in.</h2>
        <button
          className="book-button"
          onClick={() => router.push("/")}
        >
          Go to Home
        </button>
      </main>
    );
  }

  return (
    <main className="container">
      <section className="workshop-card">
        <h1>Sign In</h1>

        <p>Sign in with your Google account to book workshops.</p>

        <button
          className="book-button"
          onClick={handleGoogleLogin}
          disabled={loading}
        >
          {loading ? "Signing in..." : "Continue with Google"}
        </button>

        {error && (
          <p style={{ color: "red" }}>
            {error}
          </p>
        )}
      </section>
    </main>
  );
}
