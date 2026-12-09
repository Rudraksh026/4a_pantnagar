import Photo from "../shared/Photo";
import Link from "next/link";

export default function ResourcesSection({ resources = [] }) {
  if (resources.length === 0) {
    return null;
  }

  // Group resources by category
  const grouped = resources.reduce((acc, resource) => {
    const category = resource.category || "Campus Resources";
    if (!acc[category]) acc[category] = [];
    acc[category].push(resource);
    return acc;
  }, {});

  return (
    <section className="sec wrap">
      <h2>Campus resources</h2>
      <p className="sub">Planning a visit, or just curious how the campus looks today?</p>
      <div className="res">
        {Object.entries(grouped).map(([category, categoryResources]) => (
          <div key={category} className="res-category">
            <h3 className="res-category-title">{category}</h3>
            <div className="res-grid">
              {categoryResources.map((resource) => (
                <Link
                  href={resource.link || "#"}
                  key={resource._id}
                  className="res-card"
                  target={resource.link?.startsWith("http") ? "_blank" : undefined}
                  rel={resource.link?.startsWith("http") ? "noopener noreferrer" : undefined}
                >
                  <div className="ph"><Photo src={resource.imageUrl || "https://via.placeholder.com/400"} alt={resource.title} /></div>
                  <b>{resource.title}</b>
                  <span>{resource.description}</span>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}