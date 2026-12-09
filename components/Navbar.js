
import Link from "next/link";
import { signOut } from "firebase/auth";
import { auth } from "../lib/firebase";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user } = useAuth();

  async function handleLogout() {
    try {
      await signOut(auth);
    } catch (error) {
      alert(error.message);
    }
  }

  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link href="/" className="logo">
          Akshar Studio
        </Link>

        <div className="nav-links">
          <Link href="/">Home</Link>
          <Link href="/my-bookings">My Bookings</Link>

          {user ? (
            <>
              <span>
                Hello, {user.displayName || user.email}
              </span>

              <button onClick={handleLogout}>
                Sign Out
              </button>
            </>
          ) : (
            <Link href="/login">Sign In</Link>
          )}
        </div>
      </div>
    </nav>
  );
}
