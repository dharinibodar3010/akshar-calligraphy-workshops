
import "@/styles/globals.css";
import { ApolloProvider } from "@apollo/client";
import client from "../lib/apollo";
import Navbar from "../components/Navbar";
import { AuthProvider } from "../context/AuthContext";

export default function App({ Component, pageProps }) {
  return (
    <ApolloProvider client={client}>
      <AuthProvider>
        <Navbar />
        <Component {...pageProps} />
      </AuthProvider>
    </ApolloProvider>
  );
}
