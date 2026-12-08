export default function Footer({ settings = {} }) {
  const socials = settings.socials || {};
  const year = new Date().getFullYear();

  return (
    <footer id="contact">
      <div className="wrap">
        <div className="foot">
          <div>
            <h3 className="footer-brand">{settings.siteName || "4A Pantnagar"}</h3>
            {settings.tagline && <p>{settings.tagline}</p>}
            {settings.address && <p>{settings.address}</p>}
            <p>G.B. Pant University of Agriculture and Technology, Pantnagar</p>
            {settings.contactEmail && (
              <p><a href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a></p>
            )}
            {settings.contactPhone && (
              <p><a href={`tel:${settings.contactPhone}`}>{settings.contactPhone}</a></p>
            )}
            <p className="official-link"><a href="https://www.gbpuat.ac.in" target="_blank" rel="noopener noreferrer"><u>GBPUAT official website</u></a></p>
          </div>
          <div>
            <h3>Explore</h3>
            <ul>
              <li><a href="/alumni">Alumni Directory</a></li>
              <li><a href="/events">Events</a></li>
              <li><a href="/gallery">Gallery</a></li>
              <li><a href="/news">Newsroom</a></li>
              <li><a href="/privacy">Privacy Policy</a></li>
            </ul>
          </div>
          <div>
            <h3>Follow</h3>
            <ul>
              {socials.facebook && <li><a href={socials.facebook} target="_blank" rel="noopener noreferrer">Facebook</a></li>}
              {socials.linkedin && <li><a href={socials.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a></li>}
              {socials.instagram && <li><a href={socials.instagram} target="_blank" rel="noopener noreferrer">Instagram</a></li>}
              {socials.youtube && <li><a href={socials.youtube} target="_blank" rel="noopener noreferrer">YouTube</a></li>}
              {socials.x && <li><a href={socials.x} target="_blank" rel="noopener noreferrer">X</a></li>}
            </ul>
          </div>
        </div>
        <p className="fine">
          {settings.footerText || `© ${year} 4A Pantnagar. All rights reserved.`}
        </p>
      </div>
    </footer>
  );
}