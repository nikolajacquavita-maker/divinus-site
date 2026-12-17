export function Estrelas({ nota, className = "" }: { nota: number; className?: string }) {
  const cheias = Math.round(nota);
  return (
    <span className={`tracking-widest text-accent ${className}`} role="img" aria-label={`${nota} de 5 estrelas`}>
      {"★".repeat(cheias)}
      <span className="text-border">{"★".repeat(5 - cheias)}</span>
    </span>
  );
}
