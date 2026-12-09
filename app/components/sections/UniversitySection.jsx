import Photo from "../shared/Photo";
import Link from "next/link";

export default function UniversitySection({ university = {} }) {
  const universityName = university.name || "G.B. Pant University of Agriculture & Technology";
  const websiteUrl = university.websiteUrl || "#";
  const logoUrl = university.logoUrl || "https://via.placeholder.com/200";
  const imageUrl = university.imageUrl || "https://via.placeholder.com/800";
  const description = university.description || "";

  const universityLinks = [
    { title: "Alumni Achievements", href: "/alumni/achievements" },
    { title: "Faculty Achievements", href: "/faculty/achievements" },
    { title: "University Milestones", href: "/university/milestones" },
  ];

  return (
    <section className="sec uni">
      <div className="wrap">
        <h2>Connect with {universityName}</h2>
        <p className="sub">Follow what Pantnagar is doing, and the people who make it what it is.</p>
        <div className="uni-grid">
          {universityLinks.map((link) => (
            <Link href={link.href} key={link.title}>
              <div className="ph"><Photo src={logoUrl} alt="" /></div>
              <span>{link.title}</span>
            </Link>
          ))}
          <a href={websiteUrl} target="_blank" rel="noopener noreferrer" className="uni-wide">
            <div className="ph"><Photo src={imageUrl} alt="" /></div>
            <span>Connect With the University</span>
          </a>
        </div>
        {description && (
          <p className="uni-description">{description}</p>
        )}
      </div>
    </section>
  );
}