import Photo from "../shared/Photo";

export default function HeroSection({ onRegister, settings = {} }) {
  const heroImage = settings.university?.imageUrl || "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1200&q=70";
  const universityName = settings.university?.name || "G.B. Pant University of Agriculture and Technology";

  return (
    <section id="home" className="wrap hero">
      <div>
        <h1>Connecting Generations of Pantnagarians</h1>
        <p>Bringing together alumni of {universityName} to reconnect, share memories, celebrate achievements, and create opportunities for future generations.</p>
        <div className="links">
          <button type="button" className="btn" onClick={onRegister}>Register as Alumni</button>
          <a className="lnk" href="/alumni">Explore Alumni Network</a>
        </div>
      </div>
      <figure>
        <div className="ph"><Photo src={heroImage} alt="Main building of the Pantnagar campus" /></div>
        <figcaption>The GBPUAT campus, Pantnagar</figcaption>
      </figure>
    </section>
  );
}