"use client";

import { useState } from "react";
import Photo from "../components/shared/Photo";
import { images, imageUrl } from "../data/site-data";

const events = [
  {
    id: 1,
    title: "Pantnagarians' Alumni Meet 2026",
    date: "November 21–22, 2026",
    venue: "GBPUAT Campus, Pantnagar",
    image: images.event,
    description:
      "Two days on campus for batches of every decade to meet old friends, walk through familiar halls, and hear from the university and fellow alumni. Registration is open to all alumni and their families.",
    highlights: [
      "Batch-wise reunion sessions",
      "Campus tour with faculty guides",
      "Cultural evening with student performances",
      "Networking dinner with industry leaders",
      "AGM and elections for 4A office bearers",
    ],
  },
  {
    id: 2,
    title: "Golden Jubilee Reunion – Batch of 1976",
    date: "October 15–16, 2026",
    venue: "Alumni House, GBPUAT",
    image: imageUrl("1519085360753-af0119f7cbe7", 800),
    description:
      "Celebrating 50 years since graduation for the batch of 1976. A special programme including a memorial lecture, campus walk, and gala dinner.",
    highlights: ["Memorial lecture by distinguished alumnus", "Plantation drive at campus", "Gala dinner with batchmates"],
  },
  {
    id: 3,
    title: "Silver Jubilee Reunion – Batch of 2001",
    date: "September 12–13, 2026",
    venue: "University Convention Centre",
    image: imageUrl("1573496359142-b8d87734a5a2", 800),
    description:
      "25-year reunion for the batch of 2001. Interactive sessions, department visits, and a networking mixer with current students.",
    highlights: ["Department lab visits", "Mentoring session with students", "Batch photo at the main gate"],
  },
  {
    id: 4,
    title: "Annual Sports Meet – Alumni Edition",
    date: "December 5, 2026",
    venue: "GBPUAT Sports Complex",
    image: imageUrl("1541339907198-e08756dedf3f", 800),
    description:
      "Friendly sports competitions between alumni batches and current students. Cricket, badminton, table tennis, and athletics events.",
    highlights: ["Inter-batch cricket tournament", "Badminton doubles", "Tug of war – alumni vs students"],
  },
  {
    id: 5,
    title: "Tech Talk Series: AI in Agriculture",
    date: "January 20, 2027",
    venue: "Online (Zoom) & Auditorium, GBPUAT",
    image: imageUrl("1523050854058-8df90110c9f1", 800),
    description:
      "Industry experts and alumni share insights on AI applications in precision farming, crop monitoring, and supply chain optimization.",
    highlights: ["Keynote by Dr. Rajesh Kumar (Batch 1998)", "Panel discussion with startup founders", "Q&A session with students"],
  },
  {
    id: 6,
    title: "Entrepreneurship Conclave 2027",
    date: "February 10–11, 2027",
    venue: "Innovation Hub, GBPUAT",
    image: imageUrl("1523580846011-d3a5bc25702b", 800),
    description:
      "Showcasing alumni-led startups, pitch sessions, and mentorship opportunities. Open to all alumni and current students.",
    highlights: ["Startup pitch competition", "Investor networking session", "Workshops on funding & scaling"],
  },
];

export default function EventsPage() {
  const [activeEvent, setActiveEvent] = useState(null);

  return (
    <>
      <section className="sec">
        <div className="wrap">
          <h2>Events</h2>
          <p className="sub">Upcoming reunions, meets, conferences and alumni gatherings.</p>
        </div>
      </section>

      <section className="sec news">
        <div className="wrap">
          <div className="strip" role="list" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: "24px" }}>
            {events.map((event) => (
              <article
                key={event.id}
                role="listitem"
                className="feat"
                style={{ background: "var(--w)", borderRadius: "2px", overflow: "hidden", display: "flex", flexDirection: "column" }}
                onClick={() => setActiveEvent(event)}
              >
                <div className="ph" style={{ aspectRatio: "16/9", cursor: "pointer" }}>
                  <Photo src={event.image} alt={event.title} />
                </div>
                <div style={{ padding: "20px", display: "flex", flexDirection: "column", flex: 1 }}>
                  <time className="meta" style={{ display: "block", marginBottom: "8px", fontSize: "13px", color: "#666" }}>
                    {event.date} · {event.venue}
                  </time>
                  <h3 style={{ marginBottom: "8px", fontSize: "20px", lineHeight: "1.3" }}>{event.title}</h3>
                  <p style={{ flex: 1, marginBottom: "16px", color: "#333" }}>{event.description}</p>
                  <button className="lnk xbtn" onClick={(e) => { e.stopPropagation(); setActiveEvent(event); }}>View Details</button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {activeEvent && (
        <dialog
          id="eventDialog"
          style={{ maxWidth: "700px", width: "92vw" }}
          onClick={(event) => {
            if (event.target === event.currentTarget) setActiveEvent(null);
          }}
          onClose={() => setActiveEvent(null)}
        >
          <div className="ph" style={{ aspectRatio: "16/9", marginBottom: "20px" }}>
            <Photo src={activeEvent.image} alt={activeEvent.title} />
          </div>
          <time className="meta" style={{ display: "block", marginBottom: "12px" }}>
            {activeEvent.date} · {activeEvent.venue}
          </time>
          <h2 style={{ marginBottom: "16px" }}>{activeEvent.title}</h2>
          <p style={{ marginBottom: "20px", lineHeight: 1.7 }}>{activeEvent.description}</p>
          <h3 style={{ marginBottom: "12px" }}>Highlights</h3>
          <ul style={{ marginBottom: "24px", paddingLeft: "20px", lineHeight: 1.8 }}>
            {activeEvent.highlights.map((h, i) => (
              <li key={i}>{h}</li>
            ))}
          </ul>
          <div className="actions">
            <button className="btn" onClick={() => setActiveEvent(null)}>Close</button>
            <button className="xbtn" onClick={() => setActiveEvent(null)}>Register Interest</button>
          </div>
        </dialog>
      )}
    </>
  );
}