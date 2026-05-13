export function DataList({ title, items, renderItem, emptyMessage, variant = 'default' }) {
  return (
    <section className={`panel data-list-panel data-list-panel--${variant}`}>
      <h2>{title}</h2>
      {items?.length ? (
        <div className={`list list--${variant}`}>
          {items.map((item) => (
            <article className={`list-item list-item--${variant}`} key={item.id}>
              {renderItem(item)}
            </article>
          ))}
        </div>
      ) : (
        <p className="muted">{emptyMessage}</p>
      )}
    </section>
  );
}
