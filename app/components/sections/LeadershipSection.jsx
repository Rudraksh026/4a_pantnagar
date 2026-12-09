import Photo from "../shared/Photo";

export default function LeadershipSection({ leaders = [] }) {
  if (leaders.length === 0) {
    return null;
  }

  // Group leaders by their group
  const grouped = leaders.reduce((acc, leader) => {
    const group = leader.group || "Office Bearers";
    if (!acc[group]) acc[group] = [];
    acc[group].push(leader);
    return acc;
  }, {});

  return (
    <section id="about" className="sec wrap">
      <h2>Association leadership</h2>
      <p className="sub">The people who guide and coordinate the association.</p>
      <div className="lead">
        {Object.entries(grouped).map(([groupName, groupLeaders]) => (
          <div key={groupName} className="lead-group">
            <h3 className="lead-group-title">{groupName}</h3>
            <div className="lead-grid">
              {groupLeaders.map((leader) => (
                <figure key={leader._id}>
                  <div className="ph">
                    <Photo
                      className="leader_img"
                      src={leader.photoUrl || "https://via.placeholder.com/300"}
                      alt={`Portrait of ${leader.name}`}
                    />
                  </div>
                  <figcaption>
                    <b>{leader.name}</b>
                    <span>{leader.designation}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}