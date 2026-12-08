"use client";

import { useState } from "react";
import Photo from "../components/shared/Photo";
import { imageUrl } from "../data/site-data";

const news = [
  {
    id: 1,
    date: "2026-11-15",
    title: "Schedule for the Alumni Meet 2026 Announced",
    summary: "The detailed two-day programme for the Pantnagarians' Alumni Meet 2026 is now available. Highlights include batch-wise sessions, campus tours, and the annual general meeting.",
    content:
      "The organising committee has released the complete schedule for the Alumni Meet 2026, to be held on November 21–22 at the GBPUAT campus. The programme features:\n\n• Day 1: Registration, campus tour, batch-wise reunion sessions, cultural evening\n• Day 2: Department visits, AGM and elections, networking lunch, valedictory session\n\nAll registered alumni will receive the detailed schedule via email. Registration closes on November 10.",
    category: "Events",
    image: imageUrl("1492684223066-81342ee5ff30", 800),
  },
  {
    id: 2,
    date: "2026-11-02",
    title: "Alumni Achievements and Appointments: October Update",
    summary: "Several Pantnagar alumni have been recognised for their contributions in academia, industry, and public service this month.",
    content:
      "We are proud to share recent achievements by our alumni:\n\n• Dr. Priya Sharma (Batch 2005) appointed Dean of Research at IIT Delhi\n• Mr. Amit Singh (Batch 1998) awarded 'Agri-Entrepreneur of the Year' by FICCI\n• Prof. Ravi Kumar (Batch 1992) elected Fellow of the National Academy of Agricultural Sciences\n• Ms. Neha Gupta (Batch 2012) featured in Forbes India 30 Under 30 for her agritech startup\n\nCongratulations to all! Share your achievements with us at alumni@gbpuat.ac.in",
    category: "Achievements",
    image: imageUrl("1519085360753-af0119f7cbe7", 800),
  },
  {
    id: 3,
    date: "2026-10-20",
    title: "4A Newsletter – Autumn 2026 Issue Now Available",
    summary: "The latest issue covers the upcoming Alumni Meet, batch reunion reports, campus developments, and a special feature on sustainable farming innovations by alumni.",
    content:
      "The Autumn 2026 issue of the 4A Newsletter is now live. This edition includes:\n\n• Cover story: Preparing for Alumni Meet 2026\n• Batch reunion reports: 1976, 1986, 1996, 2001, 2011\n• Campus update: New research centre for precision agriculture\n• Alumni spotlight: Dr. Sunita Yadav's work on drought-resistant crops\n• Obituaries and in memoriam\n• Upcoming events calendar\n\nDownload the PDF from the alumni portal or read online at newsletter.4apantnagar.org",
    category: "Newsletter",
    image: imageUrl("1573496359142-b8d87734a5a2", 800),
  },
  {
    id: 4,
    date: "2026-10-08",
    title: "Association Announcement: Updating Your Alumni Details",
    summary: "All alumni are requested to update their contact information, current role, and location to receive event invitations and the quarterly newsletter.",
    content:
      "To ensure you don't miss any communications from 4A, please log in to the alumni portal and update your profile:\n\n• Current email and phone number\n• Present organisation and designation\n• City and country of residence\n• Areas of interest (mentoring, hiring, speaking, etc.)\n\nThe updated directory will be published before the Alumni Meet 2026. Your data is used only for association communications and is never shared externally.",
    category: "Announcement",
    image: imageUrl("1523050854058-8df90110c9f1", 800),
  },
  {
    id: 5,
    date: "2026-09-28",
    title: "New Life Members Welcomed in September",
    summary: "The association welcomed 47 new life members in September 2026. Life membership supports the alumni fund and grants access to exclusive events.",
    content:
      "We are delighted to welcome 47 new life members who joined in September. Life membership (₹10,000) contributes to the 4A Alumni Fund, which supports:\n\n• Student scholarships and travel grants\n• Campus infrastructure improvements\n• Alumni event subsidies\n• Emergency assistance for alumni in need\n\nNew life members receive a membership card, lapel pin, and priority registration for all events. To upgrade, visit the alumni portal or contact the 4A office.",
    category: "Membership",
    image: imageUrl("1523580846011-d3a5bc25702b", 800),
  },
  {
    id: 6,
    date: "2026-09-15",
    title: "University Foundation Week 2026 – Alumni Participation",
    summary: "Alumni are invited to participate in the University Foundation Week celebrations from November 17–23, 2026.",
    content:
      "GBPUAT will celebrate its Foundation Week from November 17–23. Alumni are invited to:\n\n• Inaugural ceremony (Nov 17)\n• Alumni-student interaction sessions (Nov 18–19)\n• Research exhibition (Nov 20)\n• Cultural programmes (Nov 21–22)\n• Closing ceremony & alumni dinner (Nov 23)\n\nSpecial alumni passes are available. Register by November 10 to receive your pass.",
    category: "Events",
    image: imageUrl("1541339907198-e08756dedf3f", 800),
  },
];

const categories = ["All", "Events", "Achievements", "Newsletter", "Announcement", "Membership"];

export default function NewsPage() {
  const [activeNews, setActiveNews] = useState(null);
  const [filter, setFilter] = useState("All");

  const filteredNews = filter === "All" ? news : news.filter((n) => n.category === filter);

  return (
    <>
      <section className="sec">
        <div className="wrap">
          <h2>Newsroom</h2>
          <p className="sub">Latest updates, achievements, announcements and alumni stories.</p>
          <div
            style={{
              display: "flex",
              gap: "12px",
              marginTop: "16px",
              flexWrap: "wrap",
            }}
            role="tablist"
          >
            {categories.map((cat) => (
              <button
                key={cat}
                role="tab"
                aria-selected={filter === cat}
                onClick={() => setFilter(cat)}
                className={`btn ${filter === cat ? "" : "xbtn"}`}
                style={{
                  background: filter === cat ? "var(--g)" : "transparent",
                  color: filter === cat ? "var(--w)" : "inherit",
                  border: filter === cat ? "none" : "1px solid var(--k)",
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="sec news">
        <div className="wrap">
          <div
            className="strip"
            role="list"
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))",
              gap: "24px",
            }}
          >
            {filteredNews.map((item) => (
              <article
                key={item.id}
                role="listitem"
                className="feat"
                style={{
                  background: "var(--w)",
                  borderRadius: "2px",
                  overflow: "hidden",
                  display: "flex",
                  flexDirection: "column",
                }}
                onClick={() => setActiveNews(item)}
              >
                <div className="ph" style={{ aspectRatio: "16/9", cursor: "pointer" }}>
                  <Photo src={item.image} alt={item.title} />
                </div>
                <div style={{ padding: "20px", display: "flex", flexDirection: "column", flex: 1 }}>
                  <div style={{ display: "flex", gap: "12px", marginBottom: "8px", flexWrap: "wrap" }}>
                    <time className="meta" style={{ fontSize: "13px", color: "#666" }}>
                      {new Date(item.date).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </time>
                    <span
                      style={{
                        background: "var(--s)",
                        padding: "2px 8px",
                        borderRadius: "2px",
                        fontSize: "12px",
                        fontWeight: 600,
                      }}
                    >
                      {item.category}
                    </span>
                  </div>
                  <h3 style={{ marginBottom: "8px", fontSize: "20px", lineHeight: "1.3", cursor: "pointer" }}>
                    {item.title}
                  </h3>
                  <p style={{ flex: 1, marginBottom: "16px", color: "#333", lineHeight: 1.6 }}>
                    {item.summary}
                  </p>
                  <button className="lnk xbtn" onClick={(e) => { e.stopPropagation(); setActiveNews(item); }}>
                    Read More
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {activeNews && (
        <dialog
          id="newsDialog"
          style={{ maxWidth: "800px", width: "92vw", maxHeight: "85vh", overflow: "auto" }}
          onClick={(event) => {
            if (event.target === event.currentTarget) setActiveNews(null);
          }}
          onClose={() => setActiveNews(null)}
        >
          <div className="ph" style={{ aspectRatio: "16/9", marginBottom: "20px" }}>
            <Photo src={activeNews.image} alt={activeNews.title} />
          </div>
          <div style={{ display: "flex", gap: "12px", marginBottom: "12px", flexWrap: "wrap" }}>
            <time className="meta" style={{ fontSize: "13px", color: "#666" }}>
              {new Date(activeNews.date).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </time>
            <span
              style={{
                background: "var(--s)",
                padding: "2px 8px",
                borderRadius: "2px",
                fontSize: "12px",
                fontWeight: 600,
              }}
            >
              {activeNews.category}
            </span>
          </div>
          <h2 style={{ marginBottom: "16px", lineHeight: 1.3 }}>{activeNews.title}</h2>
          <div style={{ lineHeight: 1.8, whiteSpace: "pre-line", color: "#333" }}>
            {activeNews.content}
          </div>
          <div className="actions" style={{ marginTop: "24px", paddingTop: "16px", borderTop: "1px solid var(--s)" }}>
            <button className="btn" onClick={() => setActiveNews(null)}>Close</button>
            <button className="xbtn" onClick={() => setActiveNews(null)}>Share</button>
          </div>
        </dialog>
      )}
    </>
  );
}