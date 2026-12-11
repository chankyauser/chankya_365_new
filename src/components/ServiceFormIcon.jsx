export default function ServiceFormIcon({ name }) {
  const props = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };

  if (name === "calendar") return <svg {...props}><rect x="3.5" y="5" width="17" height="16" rx="2.5" /><path d="M7.5 3v4M16.5 3v4M4 9.5h16M8 13h2M14 13h2M8 17h2" /></svg>;
  if (name === "message") return <svg {...props}><path d="M20 11.5a7.5 7.5 0 0 1-8 7.5 8.7 8.7 0 0 1-3.5-.7L4 20l1.3-3.6A7.1 7.1 0 0 1 4 12c0-4.1 3.6-7.5 8-7.5s8 3.1 8 7z" /><path d="M8 12h8M8 9h5" /></svg>;
  if (name === "related") return <svg {...props}><circle cx="9" cy="8" r="3" /><path d="M3.5 19c.4-3 2.2-4.5 5.5-4.5s5.1 1.5 5.5 4.5M16 5.5a3 3 0 0 1 0 5.8M17 14.5c2.2.5 3.3 2 3.5 4.5" /></svg>;
  if (name === "rating") return <svg {...props}><path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3z" /></svg>;
  if (name === "image") return <svg {...props}><rect x="3" y="5" width="18" height="15" rx="2" /><circle cx="9" cy="10" r="1.5" /><path d="m4 17 5-4 3 2 3-3 5 5" /></svg>;
  if (name === "location") return <svg {...props}><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></svg>;
  return <svg {...props}><path d="M4 5h16v14H4zM8 9h8M8 13h5" /></svg>;
}
