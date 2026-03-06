const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export default function Home() {
  return (
    <main style={{ padding: "2rem", textAlign: "center" }}>
      <h1>三条ものづくりノート</h1>
      <p style={{ marginTop: "1rem" }}>
        フロントエンドは起動しています。API: {API_URL}
      </p>
    </main>
  );
}
