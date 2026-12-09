
import Head from "next/head";
import Link from "next/link";
import { items } from "../data/items";

export default function Home({ workshops }) {
  return (
    <>
      <Head>
        <title>Akshar Calligraphy Studio | Workshops</title>
        <meta
          name="description"
          content="Book your calligraphy workshops at Akshar Studio."
        />
      </Head>

      <main className="container">
        <section className="hero">
          <p className="subtitle">WELCOME TO AKSHAR STUDIO</p>
          <h1>Discover the Art of Calligraphy</h1>
          <p>
            Join our weekend workshops and learn beautiful lettering
            styles with expert guidance.
          </p>
        </section>

        <h2 className="section-title">Our Workshops</h2>

        <div className="workshop-grid">
          {workshops.map((workshop) => (
            <div className="workshop-card" key={workshop.id}>
              <span className="workshop-type">{workshop.type}</span>

              <h3>{workshop.title}</h3>

              <p className="workshop-date">{workshop.date}</p>

              <p className="workshop-price">
                Rs. {workshop.price.toLocaleString("en-IN")} / person
              </p>

              <p className="workshop-rule">{workshop.rule}</p>

              <p>Available places: {workshop.places}</p>

              <Link
                href={"/workshops/" + workshop.id}
                className="book-button"
              >
                View Workshop
              </Link>
            </div>
          ))}
        </div>
      </main>
    </>
  );
}

export async function getStaticProps() {
  const workshops = [...items].sort((a, b) => {
    return new Date(a.date) - new Date(b.date);
  });

  return {
    props: {
      workshops
    }
  };
}
