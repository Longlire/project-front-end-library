import { Link } from "react-router-dom";

export default function Categorie({ name, description, index = 0 }) {
  const isPalestineCollection = name === "Palestine";

  return (
    <article className={`category-card category-tone-${index % 6}${isPalestineCollection ? " category-card-palestine" : ""}`}>
      <div className="category-card-top">
        <span className="category-monogram" aria-hidden="true">
          {name.charAt(0)}
        </span>
        <span className="category-number">{String(index + 1).padStart(2, "0")}</span>
      </div>
      <div className="category-card-body">
        <h3>{name}</h3>
        <p>{description}</p>
      </div>
      <Link className="category-card-link" to="/home" aria-label={`Browse the catalogue from ${name}`}>
        Browse catalogue
        <span aria-hidden="true">↗</span>
      </Link>
    </article>
  );
}
