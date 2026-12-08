import "./shell.css";

export function Card({ children, className = "", header, footer }) {
  return (
    <div className={`shell-card ${className}`}>
      {header && <div className="shell-card-header">{header}</div>}
      <div className="shell-card-body">{children}</div>
      {footer && <div className="shell-card-footer">{footer}</div>}
    </div>
  );
}

export function StatCard({ icon, iconColor = "blue", value, label, sublabel, link, comparison, disabled }) {
  return (
    <div className={`shell-statcard ${disabled ? "disabled" : ""}`} aria-disabled={disabled}>
      <div className={`shell-statcard-icon ${iconColor}`} aria-hidden="true">
        {icon}
      </div>
      <div className="shell-statcard-value">{value}</div>
      <div className="shell-statcard-label">{label}</div>
      {sublabel && <div className="shell-statcard-sublabel">{sublabel}</div>}
      {comparison && (
        <div className="shell-statcard-comparison">
          {comparison.map((c, i) => (
            <div key={i} className="shell-statcard-comparison-item">
              <span className="shell-statcard-comparison-label">{c.label}</span>
              <span className="shell-statcard-comparison-value">{c.value}</span>
            </div>
          ))}
        </div>
      )}
      {link && !disabled && (
        <a href={link.href} className="shell-statcard-link">
          {link.label}
        </a>
      )}
    </div>
  );
}

export function PageHeader({ title, subtitle, children }) {
  return (
    <div className="shell-pageheader">
      <h1 className="shell-pageheader-title">{title}</h1>
      {subtitle && <p className="shell-pageheader-subtitle">{subtitle}</p>}
      {children}
    </div>
  );
}

export function Tile({ icon, iconColor = "blue", label, href, disabled, soon }) {
  const content = (
    <>
      <div className={`shell-tile-icon ${iconColor}`} aria-hidden="true">{icon}</div>
      <span className="shell-tile-label">{label}</span>
      {soon && <span className="shell-tile-soon">Soon</span>}
    </>
  );

  if (disabled || !href) {
    return <div className={`shell-tile disabled`} aria-disabled={!!disabled}>{content}</div>;
  }

  return <a href={href} className="shell-tile">{content}</a>;
}

export function PillButton({ variant = "blue", children, href, onClick, disabled, icon, size = "md", loading, ...props }) {
  const className = `shell-pillbtn ${variant} ${size} ${disabled ? "disabled" : ""} ${loading ? "loading" : ""}`;

  if (href) {
    return (
      <a href={href} className={className} aria-disabled={disabled} {...props}>
        {icon && <span aria-hidden="true">{icon}</span>}
        {loading && <span className="shell-pillbtn-spinner" aria-hidden="true">⟳</span>}
        {children}
      </a>
    );
  }

  return (
    <button className={className} onClick={onClick} disabled={disabled || loading} {...props}>
      {icon && <span aria-hidden="true">{icon}</span>}
      {loading && <span className="shell-pillbtn-spinner" aria-hidden="true">⟳</span>}
      {children}
    </button>
  );
}