import Photo from "../shared/Photo";
import Link from "next/link";

export default function AlumniSection({ featuredAlumni = [] }) {
  if (featuredAlumni.length === 0) {
    return null;
  }

  return (
    <section id="alumni" className="sec wrap">
      <div className="alumni-head">
        <div>
          <h2>Featured alumni</h2>
          <p>Outstanding alumni making an impact in their fields.</p>
        </div>
        <Link className="lnk" href="/alumni">Browse Alumni Directory</Link>
      </div>
      <div className="mem">
        {featuredAlumni.map((alumni) => (
          <Link
            href={alumni.linkedinUrl || "#"}
            key={alumni._id}
            target={alumni.linkedinUrl ? "_blank" : undefined}
            rel={alumni.linkedinUrl ? "noopener noreferrer" : undefined}
            className="alumni-card"
          >
            <div className="ph"><Photo src={alumni.photoUrl || "https://via.placeholder.com/300"} alt={alumni.name} /></div>
            <b>{alumni.name}</b>
            <span>Batch of {alumni.batch} · {alumni.branch}</span>
            <span className="alumni-role">{alumni.currentRole} at {alumni.company}</span>
            {alumni.testimonial && <p className="alumni-testimonial">"{alumni.testimonial}"</p>}
          </Link>
        ))}
      </div>
    </section>
  );
}