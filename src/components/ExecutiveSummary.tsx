type ExecutiveSummaryProps = {
  title: string;
  paragraphs: string[];
};

function ExecutiveSummary({ title, paragraphs }: ExecutiveSummaryProps) {
  return (
    <section className="panel summary-panel">
      <p className="eyebrow">Mock de IA</p>
      <h2>{title}</h2>
      <div className="summary-copy">
        {paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    </section>
  );
}

export default ExecutiveSummary;