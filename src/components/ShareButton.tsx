"use client";
export default function ShareButton({ title, text }: { title: string; text: string }) {
  function share() {
    const url = window.location.href;
    if (navigator.share) navigator.share({ title, text, url }).catch(() => {});
    else window.open("https://wa.me/?text=" + encodeURIComponent(`${text} ${url}`), "_blank", "noopener");
  }
  return <button type="button" className="btn o" onClick={share}>Partager</button>;
}
