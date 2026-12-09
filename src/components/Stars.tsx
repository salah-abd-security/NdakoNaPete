export default function Stars({ value }: { value: number }) {
  const r = Math.max(0, Math.min(5, Math.round(value)));
  return <span aria-label={`${value} sur 5`} style={{ color: "#FF8716", letterSpacing: 1 }}>{"★".repeat(r)}<span style={{ color: "#DCE3F0" }}>{"★".repeat(5 - r)}</span></span>;
}
