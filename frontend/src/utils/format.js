const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

// Change "INR" / "en-IN" above to switch currency everywhere.
export const formatFee = (f) => (f == null || f === "" ? "" : Number(f) === 0 ? "Free" : money.format(f));

export const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "";

// Each category gets its own stable colour, so the catalog reads at a glance.
export const categoryColor = (name = "") => {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) % 360;
  return `hsl(${h} 55% 36%)`;
};

export const initials = (s = "") =>
  s.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("");
