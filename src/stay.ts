export const HOST_EMAIL = "villa.dartemis@gmail.com";

export const HOUSE = {
  name: "Dartemis",
  place: "Fontane Bianche, Sicily",
  sleeps: 12,
  rooms: 6,
};

export type Photo = {
  src: string;
  alt: string;
  caption: string;
};

const img = (id: string, width: number) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=80`;

export const PHOTOS = {
  hero: {
    src: img("photo-1507525428034-b723cf961d3e", 2000),
    alt: "Pale sand meeting clear shallow sea",
    caption: "The beach in front of town",
  },
  terrace: {
    src: img("photo-1600210492486-724fe5c67fb0", 1600),
    alt: "Sunlit living room opening toward a terrace",
    caption: "The long room, open to the terrace",
  },
  bedroom: {
    src: img("photo-1616594039964-ae9021a400a0", 1400),
    alt: "Quiet bedroom with linen bedding and morning light",
    caption: "One of the six rooms",
  },
  kitchen: {
    src: img("photo-1556912172-45b7abe8b7e1", 1400),
    alt: "A simple kitchen with a wooden table",
    caption: "Kitchen for long lunches",
  },
  water: {
    src: img("photo-1500375592092-40eb2168fd21", 1400),
    alt: "Calm sea under a pale sky",
    caption: "West light on the water",
  },
  coast: {
    src: img("photo-1473116763249-2faaef81ccda", 1800),
    alt: "Shallow clear water over a sandy bottom",
    caption: "The coast south of Siracusa",
  },
} satisfies Record<string, Photo>;

export const ROOMS = [
  {
    name: "Six rooms",
    detail: "The whole villa is one booking. Enough room for a family, or two or three households sharing the week.",
  },
  {
    name: "The beach",
    detail: "Fontane Bianche is a long beach of pale sand and shallow water, on the coast south of Siracusa.",
  },
  {
    name: "Siracusa",
    detail: "Ortigia, the island old town, is about twenty minutes by car. Catania airport is roughly an hour.",
  },
];

export const SEASONS = [
  { when: "July and August", months: [7, 8], rate: "€6,800", minimum: 7, note: "7-night minimum" },
  { when: "June and September", months: [6, 9], rate: "€4,600", minimum: 7, note: "7-night minimum" },
  { when: "May and October", months: [5, 10], rate: "€3,200", minimum: 3, note: "3-night minimum" },
  { when: "November to April", months: [11, 12, 1, 2, 3, 4], rate: "On request", minimum: 3, note: "Ask for the dates" },
];

export function nightsBetween(arrival: string, departure: string): number | null {
  if (!arrival || !departure) return null;
  const start = Date.parse(`${arrival}T00:00:00`);
  const end = Date.parse(`${departure}T00:00:00`);
  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return null;
  return Math.round((end - start) / 86_400_000);
}

export function seasonFor(arrival: string): { rate: string; minimum: number } | null {
  if (!arrival) return null;
  const month = Number(arrival.slice(5, 7));
  if (!month) return null;
  const season = SEASONS.find((item) => item.months.includes(month));
  if (!season) return null;
  return { rate: season.rate, minimum: season.minimum };
}

export function todayISO(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

export function addDays(iso: string, days: number): string {
  const date = new Date(`${iso}T00:00:00`);
  date.setDate(date.getDate() + days);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}
