type DecisionProposalProps = {
  title: string;
  decision: string;
  rationale: string[];
};

function DecisionProposal({ title, decision, rationale }: DecisionProposalProps) {
  return (
    <section className="panel decision-panel">
      <p className="eyebrow">Cierre ejecutivo</p>
      <h2>{title}</h2>
      <p className="decision-text">{decision}</p>
      <ul className="decision-list">
        {rationale.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}

export default DecisionProposal;