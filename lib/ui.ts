export function nadaSkor(skor: number) {
  if (skor >= 80) return { label: "Inklusif", warna: "#6BA43A", teks: "text-[#5E9B2F]", badge: "bg-[#E8F5E2] text-[#3F7D1F] ring-[#CFE8C2]" };
  if (skor >= 50) return { label: "Perlu perbaikan", warna: "#EBB43A", teks: "text-[#E0A21B]", badge: "bg-[#FFF1D6] text-[#B7791F] ring-[#F7DFA8]" };
  return { label: "Kritis", warna: "#E5604F", teks: "text-[#D6403F]", badge: "bg-[#FDE9E7] text-[#D6403F] ring-[#F8CFCB]" };
}

export function inisial(nama: string) {
  return nama.replace(/^PT /, "").split(" ").slice(0, 2).map((w) => w[0]).join("");
}

const LOGO = [
  "bg-[#3B2F8F] text-white",
  "bg-[#E8A12E] text-white",
  "bg-[#1D4E89] text-white",
  "bg-[#6BA43A] text-white",
  "bg-[#9B51E0] text-white",
  "bg-[#116B5B] text-white",
];
export function warnaLogo(nama: string) {
  return LOGO[[...nama].reduce((a, c) => a + c.charCodeAt(0), 0) % LOGO.length];
}
