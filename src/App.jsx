import React, { useState } from "react";

export default function App() {
  const [query, setQuery] = useState("");
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const searchBooks = async () => {
    if (!query.trim()) {
      setError("Please enter a book title.");
      setBooks([]);
      return;
    }
    setError("");
    setLoading(true);
    setBooks([]);
    try {
      const q = encodeURIComponent(query.trim());
      const res = await fetch(`https://openlibrary.org/search.json?title=${q}`);
      if (!res.ok) throw new Error("Network response was not ok");
      const data = await res.json();
      if (!data.docs || data.docs.length === 0) {
        setError("No results found.");
        setBooks([]);
      } else {
        setBooks(data.docs.slice(0, 10)); 
      }
    } catch (err) {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") searchBooks();
  };

  return (
    <div className="app-root" style={{ fontFamily: "system-ui, Arial", padding: 20 }}>
      <h1 style={{ marginBottom: 12 }}>📚 Book Finder</h1>

      <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        <input
          aria-label="Book title"
          placeholder="Enter book title (e.g., harry potter)"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          style={{
            flex: 1,
            padding: "8px 10px",
            border: "1px solid #ccc",
            borderRadius: 6,
            minWidth: 200,
          }}
        />
        <button
          onClick={searchBooks}
          style={{
            padding: "8px 12px",
            borderRadius: 6,
            border: "none",
            background: "#2563eb",
            color: "white",
            cursor: "pointer",
          }}
        >
          Search
        </button>
      </div>

      {loading && <p>Loading…</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
          gap: 12,
          marginTop: 12,
        }}
      >
        {books.map((book, i) => {
          const title = book.title || "Untitled";
          const author = Array.isArray(book.author_name) ? book.author_name[0] : book.author_name || "Unknown";
          const coverId = book.cover_i;
          const coverUrl = coverId
            ? `https://covers.openlibrary.org/b/id/${coverId}-M.jpg`
            : null;

          return (
            <div key={i} style={{ border: "1px solid #e5e7eb", padding: 12, borderRadius: 8 }}>
              <div style={{ minHeight: 140, display: "flex", alignItems: "center", justifyContent: "center" }}>
                {coverUrl ? (
                  <img src={coverUrl} alt={`Cover of ${title}`} style={{ maxHeight: 140, borderRadius: 4 }} />
                ) : (
                  <div style={{ color: "#6b7280" }}>No cover</div>
                )}
              </div>
              <h3 style={{ margin: "8px 0 4px", fontSize: 16 }}>{title}</h3>
              <p style={{ margin: 0, color: "#374151" }}>{author}</p>
              <p style={{ marginTop: 8, fontSize: 12, color: "#6b7280" }}>
                First published: {book.first_publish_year ?? "N/A"}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
