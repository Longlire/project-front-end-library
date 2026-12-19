import { useState } from "react";
import { Link } from "react-router-dom";
import Categorie from "./Categorie";
import "./list.css";

const categories = [
  {
    name: "Fiction & Literature",
    description: "Novels, short stories, poetry, and timeless classics from writers around the world.",
  },
  {
    name: "Science & Technology",
    description: "Discover new ideas in science, engineering, computing, and the natural world.",
  },
  {
    name: "History & Society",
    description: "Explore the people, events, and movements that have shaped our shared world.",
  },
  {
    name: "Art & Design",
    description: "Find inspiration through visual arts, architecture, photography, and creative design.",
  },
  {
    name: "Business & Economics",
    description: "Practical knowledge for understanding markets, leadership, and working life.",
  },
  {
    name: "Children’s Books",
    description: "Colorful stories and friendly adventures for young readers and growing imaginations.",
  },
  {
    name: "Philosophy & Ideas",
    description: "Thoughtful books about big questions, different perspectives, and how we live.",
  },
  {
    name: "Palestine",
    description: "A collection dedicated to Palestinian history, culture, literature, and voices.",
  },
];

export default function List() {
  const [search, setSearch] = useState("");
  const normalizedSearch = search.trim().toLowerCase();
  const filteredCategories = categories.filter((category) =>
    `${category.name} ${category.description}`.toLowerCase().includes(normalizedSearch)
  );

  return (
    <main className="category-page">
      <section className="category-hero">
        <div className="container">
          <div className="row align-items-end g-4">
            <div className="col-lg-8">
              <span className="category-eyebrow">The library collection</span>
              <h1>Find a subject that sparks your curiosity.</h1>
              <p>
                Browse our collections and discover something new, from inspiring
                stories to practical knowledge and big ideas.
              </p>
            </div>
            <div className="col-lg-4 text-lg-end">
              <Link className="btn category-browse-button" to="/home">
                Browse all books
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="container category-content">
        <div className="category-toolbar">
          <div>
            <span className="category-section-label">Browse collections</span>
            <h2>What would you like to read?</h2>
          </div>
          <label className="category-search">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-4-4" />
            </svg>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search collections..."
              aria-label="Search collections"
            />
          </label>
        </div>

        <div className="category-result-count" aria-live="polite">
          {filteredCategories.length} {filteredCategories.length === 1 ? "collection" : "collections"}
        </div>

        {filteredCategories.length > 0 ? (
          <div className="row g-4">
            {filteredCategories.map((category) => (
              <div className="col-sm-6 col-lg-4 col-xl-3" key={category.name}>
                <Categorie
                  name={category.name}
                  description={category.description}
                  index={categories.indexOf(category)}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="category-empty">
            <span>No matching collections</span>
            <h3>Try a different search.</h3>
            <p>We could not find a collection matching “{search}”.</p>
            <button className="btn category-clear-button" onClick={() => setSearch("")}>
              Clear search
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
