export function Spinner() {
  return <span className="loading-spinner" aria-hidden="true" />;
}

export function LoadingIndicator({ label, cards = false }: { label: string; cards?: boolean }) {
  return (
    <div className="loading-indicator">
      <p role="status"><Spinner />{label}</p>
      {cards && (
        <div className="catalog-grid" aria-hidden="true">
          {[1, 2, 3].map((card) => (
            <div className="catalog-card loading-card" key={card}><span /><span /><span /></div>
          ))}
        </div>
      )}
    </div>
  );
}
