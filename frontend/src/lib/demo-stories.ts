import type { Story } from "@/lib/memories-api";

// Dummy dataset used as a fallback so the map is populated even when the
// backend is unreachable. Coordinates are real-world lat/lng pairs.
export const DEMO_STORIES: Story[] = [
  {
    id: 9001,
    title: "Sunrise over the Taj",
    content:
      "Reached Agra before dawn. The marble turned peach, then gold — worth every hour of the night train.",
    latitude: 27.1751,
    longitude: 78.0421,
    tags: "india, sunrise, travel",
    userId: 1,
    createdAt: new Date(Date.now() - 2 * 86_400_000).toISOString(),
  },
  {
    id: 9002,
    title: "A quiet canal in Kyoto",
    content:
      "Cherry petals on the Philosopher's Path. Barely a sound except a heron taking off.",
    latitude: 35.0271,
    longitude: 135.7955,
    tags: "japan, spring, quiet",
    userId: 2,
    createdAt: new Date(Date.now() - 5 * 86_400_000).toISOString(),
  },
  {
    id: 9003,
    title: "Midnight in Reykjavík",
    content:
      "Aurora over Hallgrímskirkja. My camera couldn't keep up but the sky put on the show anyway.",
    latitude: 64.1466,
    longitude: -21.9426,
    tags: "iceland, aurora, night",
    userId: 3,
    createdAt: new Date(Date.now() - 7 * 86_400_000).toISOString(),
  },
  {
    id: 9004,
    title: "Coffee on 5th Ave",
    content:
      "First morning in New York. Steam, taxis, and a bagel that ruined every other bagel for me.",
    latitude: 40.7549,
    longitude: -73.984,
    tags: "nyc, food, morning",
    userId: 1,
    createdAt: new Date(Date.now() - 10 * 86_400_000).toISOString(),
  },
  {
    id: 9005,
    title: "Sail day in Sydney",
    content: "Wind was perfect off the Heads. Circled the Opera House twice.",
    latitude: -33.8568,
    longitude: 151.2153,
    tags: "australia, sailing",
    userId: 4,
    createdAt: new Date(Date.now() - 14 * 86_400_000).toISOString(),
  },
  {
    id: 9006,
    title: "Sunset dunes, Merzouga",
    content:
      "Camel trek into the Erg Chebbi. The silence at dusk was the loudest thing I've ever heard.",
    latitude: 31.0983,
    longitude: -4.0128,
    tags: "morocco, desert, sunset",
    userId: 2,
    createdAt: new Date(Date.now() - 18 * 86_400_000).toISOString(),
  },
  {
    id: 9007,
    title: "Café on Rua Augusta",
    content:
      "Pastel de nata, a strong bica, and buskers playing fado on the corner. Lisbon does afternoons right.",
    latitude: 38.7099,
    longitude: -9.1365,
    tags: "portugal, food, city",
    userId: 5,
    createdAt: new Date(Date.now() - 22 * 86_400_000).toISOString(),
  },
  {
    id: 9008,
    title: "Machu Picchu, first light",
    content:
      "Hiked up in the dark. Clouds broke exactly as the sun cleared the ridge. Unreal.",
    latitude: -13.1631,
    longitude: -72.545,
    tags: "peru, hike, sunrise",
    userId: 3,
    createdAt: new Date(Date.now() - 26 * 86_400_000).toISOString(),
  },
  {
    id: 9009,
    title: "Northern lights, Tromsø",
    content: "Fingers frozen, jaw dropped. Green ribbons across the whole sky.",
    latitude: 69.6492,
    longitude: 18.9553,
    tags: "norway, aurora, winter",
    userId: 4,
    createdAt: new Date(Date.now() - 30 * 86_400_000).toISOString(),
  },
  {
    id: 9010,
    title: "Table Mountain hike",
    content:
      "Cape Town below, two oceans on the horizon. Best lunch spot on the continent.",
    latitude: -33.9628,
    longitude: 18.4098,
    tags: "south africa, hike",
    userId: 5,
    createdAt: new Date(Date.now() - 35 * 86_400_000).toISOString(),
  },
];
