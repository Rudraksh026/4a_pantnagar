import Link from "next/link";

export default function NotFound() {
  return (
    <div style={{ padding: "48px 24px", textAlign: "center", maxWidth: "600px", margin: "0 auto" }}>
      <h1 style={{ fontSize: "clamp(32px, 5vw, 48px)", marginBottom: "16px" }}>404</h1>
      <h2 style={{ fontSize: "clamp(24px, 3vw, 32px)", marginBottom: "16px" }}>Page not found</h2>
      <p style={{ color: "#666", lineHeight: 1.6, marginBottom: "24px" }}>
        Sorry, we couldn&apos;t find the page you&apos;re looking for.
      </p>
      <Link href="/" className="btn">Go home</Link>
    </div>
  );
}