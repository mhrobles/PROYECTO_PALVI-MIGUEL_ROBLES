type EmptyStateProps = {
  title: string;
  description: string;
};

function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <section className="panel error-panel">
      <p className="eyebrow">Sin datos</p>
      <h1>{title}</h1>
      <p>{description}</p>
    </section>
  );
}

export default EmptyState;