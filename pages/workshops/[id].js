
import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import { items } from "../../data/items";
import { useAuth } from "../../context/AuthContext";
import { db } from "../../lib/firebase";
import {
  collection,
  addDoc,
  onSnapshot,
  query,
  where,
  serverTimestamp,
} from "firebase/firestore";

import { gql, useLazyQuery } from "@apollo/client";

const GET_QUOTE = gql`
  query GetQuote($itemId: ID!, $people: Int!, $option: Boolean!) {
    quote(itemId: $itemId, people: $people, option: $option) {
      base
      discount
      fee
      total
    }
  }
`;

export default function WorkshopDetails({ workshop }) {
  const router = useRouter();
  const { user, checkingAuth } = useAuth();

  const [people, setPeople] = useState(1);
  const [penKit, setPenKit] = useState(false);
  const [phone, setPhone] = useState("");
  const [availablePlaces, setAvailablePlaces] = useState(workshop.places);
  const [bookingMessage, setBookingMessage] = useState("");
  const [bookingLoading, setBookingLoading] = useState(false);

  const [getQuote, { loading, error, data }] = useLazyQuery(GET_QUOTE, {
    fetchPolicy: "no-cache",
  });

  useEffect(() => {
    const bookingQuery = query(
      collection(db, "bookings"),
      where("item", "==", workshop.id),
      where("status", "==", "Confirmed")
    );

    const unsubscribe = onSnapshot(bookingQuery, (snapshot) => {
      let bookedPeople = 0;

      snapshot.forEach((doc) => {
        bookedPeople += doc.data().people;
      });

      setAvailablePlaces(
        Math.max(0, workshop.places - bookedPeople)
      );
    });

    return () => unsubscribe();
  }, [workshop.id, workshop.places]);

  function handleGetQuote() {
    setBookingMessage("");

    getQuote({
      variables: {
        itemId: workshop.id,
        people: Number(people),
        option: penKit,
      },
    });
  }

  async function handleBooking() {
    setBookingMessage("");

    if (!user) {
      router.push("/login");
      return;
    }

    if (!data || !data.quote) {
      setBookingMessage("Please calculate your quote first.");
      return;
    }

    if (!/^[0-9]{10}$/.test(phone)) {
      setBookingMessage("Please enter a valid 10-digit phone number.");
      return;
    }

    if (Number(people) > availablePlaces) {
      setBookingMessage("Only " + availablePlaces + " places left.");
      return;
    }

    try {
      setBookingLoading(true);

      await addDoc(collection(db, "bookings"), {
        item: workshop.id,
        people: Number(people),
        option: penKit,
        total: data.quote.total,
        phone: phone,
        uid: user.uid,
        status: "Confirmed",
        createdAt: serverTimestamp(),
      });

      setBookingMessage("Booking confirmed successfully!");
      setPhone("");
    } catch (error) {
      setBookingMessage("Booking failed: " + error.message);
    } finally {
      setBookingLoading(false);
    }
  }

  return (
    <>
      <Head>
        <title>{workshop.title} | Akshar Studio</title>
      </Head>

      <main className="container">
        <section className="hero">
          <p className="subtitle">{workshop.type}</p>
          <h1>{workshop.title}</h1>
          <p>{workshop.date}</p>
          <h2>Workshop Details</h2>
          <p>{workshop.rule}</p>
          <p>Price: Rs. {workshop.price} per person</p>
          <p>Total Places: {workshop.places}</p>
          <p>
            <strong>Available Places: {availablePlaces}</strong>
          </p>
        </section>

        <section className="workshop-card">
          <h2>Calculate Your Quote</h2>

          <label htmlFor="people">Number of People</label>
          <input
            id="people"
            type="number"
            min="1"
            max="6"
            value={people}
            onChange={(e) => setPeople(e.target.value)}
          />

          <br />
          <br />

          <label>
            <input
              type="checkbox"
              checked={penKit}
              onChange={(e) => setPenKit(e.target.checked)}
            />
            Add Pen Kit (Rs. 250 per person)
          </label>

          <br />
          <br />

          <button
            className="book-button"
            onClick={handleGetQuote}
            disabled={loading}
          >
            {loading ? "Calculating..." : "Get Quote"}
          </button>

          {error && (
            <p style={{ color: "red" }}>{error.message}</p>
          )}

          {data && data.quote && (
            <div style={{ marginTop: "25px" }}>
              <h2>Quote Summary</h2>
              <p>Base Price: Rs. {data.quote.base.toFixed(2)}</p>
              <p>Discount: Rs. {data.quote.discount.toFixed(2)}</p>
              <p>Pen Kit Fee: Rs. {data.quote.fee.toFixed(2)}</p>
              <h2>Total: Rs. {data.quote.total.toFixed(2)}</h2>
            </div>
          )}
        </section>

        <section className="workshop-card">
          <h2>Book This Workshop</h2>

          {!checkingAuth && !user && (
            <p>Please Sign In to book this workshop.</p>
          )}

          {user && (
            <>
              <p>Hello, {user.displayName}</p>

              <label htmlFor="phone">Phone Number</label>
              <input
                id="phone"
                type="tel"
                maxLength="10"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Enter 10-digit phone number"
              />

              <br />
              <br />

              <button
                className="book-button"
                onClick={handleBooking}
                disabled={bookingLoading}
              >
                {bookingLoading ? "Booking..." : "Confirm Booking"}
              </button>
            </>
          )}

          {bookingMessage && (
            <p style={{ marginTop: "15px" }}>
              {bookingMessage}
            </p>
          )}
        </section>
      </main>
    </>
  );
}

export async function getServerSideProps(context) {
  const id = context.params.id;

  const workshop = items.find((item) => item.id === id);

  if (!workshop) {
    return { notFound: true };
  }

  return {
    props: { workshop },
  };
}
