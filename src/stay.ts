export function hostEmail(): string {
  const characters = new Uint8Array([
    118, 105, 108, 108, 97, 46, 100, 97, 114, 116, 101, 109, 105, 115, 64, 103, 109, 97, 105, 108,
    46, 99, 111, 109,
  ]);
  return new TextDecoder().decode(characters);
}

export const HOUSE = {
  name: "Villa Dartemis",
  place: "Fontane Bianche, Sicily",
  sleeps: 15,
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
  livingRoom: {
    src: "/living-room-render.jpeg",
    alt: "Living room render with a fireplace and pale sofas",
    caption: "Living room render",
  },
  diningRoom: {
    src: "/dining-room-render.jpeg",
    alt: "Dining room render with a breakfast buffet and tables",
    caption: "Dining room render",
  },
  bathroom: {
    src: "/bathroom-render.jpeg",
    alt: "Bathroom render with a freestanding bath and sea view",
    caption: "Bathroom render",
  },
  garden: {
    src: "/villa-garden.jpg",
    alt: "Villa garden with a central pine tree and stone paths",
    caption: "The garden",
  },
  terraceView: {
    src: "/terrace-view.jpg",
    alt: "Sea view over the rooftops from the terrace",
    caption: "The view from the terrace",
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
