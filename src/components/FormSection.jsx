export function FormSection({ title, description, children }) {
  return (
    <section className="panel">
      <div className="section-heading">
        <h2>{title}</h2>
        {description ? <p className="muted">{description}</p> : null}
      </div>
      {children}
    </section>
  );
}
