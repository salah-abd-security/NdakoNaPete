export default function Avatar({ url, name, size = 96 }: { url?: string | null; name: string; size?: number }) {
  const initial = (name.trim()[0] ?? "?").toUpperCase();
  return <span className="avatar-lg" style={{ width: size, height: size, fontSize: Math.round(size * 0.42) }}>{url ? <img src={url} alt="" /> : initial}</span>;
}
