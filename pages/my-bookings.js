
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import { useAuth } from "../context/AuthContext";
import { db } from "../lib/firebase";

import {
  collection,
  query,
  where,
  onSnapshot,
  updateDoc,
  doc,
} from "firebase/firestore";

import { items } from "../data/items";

export default function MyBookings() {
  const router = useRouter();
  const { user, checkingAuth } = useAuth();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (checkingAuth) {
      return;
    }

    if (!user) {
      router.replace("/login");
      setLoading(false);
      return;
    }

    const bookingQuery = query(
      collection(db, "bookings"),
      where("uid", "==", user.uid)
    );

    const unsubscribe = onSnapshot(
      bookingQuery,
      (snapshot) => {
        const bookingList = snapshot.docs.map((document) => ({
          id: document.id,
          ...document.data(),
        }));

        setBookings(bookingList);
        setLoading(false);
      },
      (error) => {
        console.error(error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user, checkingAuth, router]);

  async function handleCancel(booking) {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmed) {
      return;
    }

    try {
      await updateDoc(doc(db, "bookings", booking.id), {
        status: "Cancelled",
      });

      alert("Booking cancelled successfully!");
    } catch (error) {
      alert("Cancellation failed: " + error.message);
    }
  }

  if (checkingAuth || loading) {
    return (
      <main className="container">
        <h2>Checking login...</h2>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="container">
        <h2>Please sign in.</h2>
      </main>
    );
  }

  const confirmedBookings = bookings.filter(
    (booking) => booking.status === "Confirmed"
  );

  const totalPaid = confirmedBookings.reduce(
    (sum, booking) => sum + booking.total,
    0
  );

  const feesKept = bookings
    .filter((booking) => booking.status === "Cancelled")
    .reduce(
      (sum, booking) => sum + booking.people * 200,
      0
    );

  return (
    <>
      <Head>
        <title>My Bookings | Akshar Studio</title>
      </Head>

      <main className="container">
        <section className="hero">
          <h1>My Bookings</h1>
          <p>Manage your workshop bookings here.</p>
        </section>

        <section className="workshop-grid">
          <div className="workshop-card">
            <h3>Confirmed Bookings</h3>
            <h2>{confirmedBookings.length}</h2>
          </div>

          <div className="workshop-card">
            <h3>Total Paid</h3>
            <h2>Rs. {totalPaid.toFixed(2)}</h2>
          </div>

          <div className="workshop-card">
            <h3>Fees Kept</h3>
            <h2>Rs. {feesKept.toFixed(2)}</h2>
          </div>
        </section>

        <h2 className="section-title">Booking Details</h2>

        {bookings.length === 0 ? (
          <p>No bookings yet.</p>
        ) : (
          <div className="workshop-grid">
            {bookings.map((booking) => {
              const workshop = items.find(
                (item) => item.id === booking.item
              );

              const cancellationFee = booking.people * 200;
              const refund = booking.total - cancellationFee;

              return (
                <div className="workshop-card" key={booking.id}>
                  <h3>
                    {workshop
                      ? workshop.title
                      : "Workshop"}
                  </h3>

                  <p>People: {booking.people}</p>

                  <p>
                    Pen Kit: {booking.option ? "Yes" : "No"}
                  </p>

                  <p>Phone: {booking.phone}</p>

                  <p>
                    Total: Rs. {booking.total.toFixed(2)}
                  </p>

                  <p>
                    Status: <strong>{booking.status}</strong>
                  </p>

                  {booking.status === "Confirmed" && (
                    <button
                      className="book-button"
                      onClick={() => handleCancel(booking)}
                    >
                      Cancel Booking
                    </button>
                  )}

                  {booking.status === "Cancelled" && (
                    <div>
                      <p>
                        Cancellation Fee: Rs.{" "}
                        {cancellationFee.toFixed(2)}
                      </p>

                      <p>
                        Refund Amount: Rs.{" "}
                        {Math.max(0, refund).toFixed(2)}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>
    </>
  );
}
