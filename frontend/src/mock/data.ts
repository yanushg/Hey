export type Person = {
  id: string;
  name: string;
  age: number;
  city: string;
  headline: string;
  score: number;
  reasons: { ok: string[]; warn: string[] };
};

export const venues = [
  { id: "bugsy", name: "Bugsy Bar", area: "Tel Aviv" },
  { id: "porto", name: "Porto", area: "Tel Aviv" },
  { id: "wine", name: "Wine Garden", area: "Netanya" },
];

export const peopleHereByVenue: Record<string, Person[]> = {
  bugsy: [
    {
      id: "u1",
      name: "Amit",
      age: 34,
      city: "Tel Aviv",
      headline: "No endless texting — let’s meet if it feels right.",
      score: 92,
      reasons: { ok: ["Family goals aligned", "Non-smoker", "Active lifestyle"], warn: ["More social than you"] },
    },
    {
      id: "u2",
      name: "Daniel",
      age: 31,
      city: "Ramat Gan",
      headline: "Calm energy, honest communication, stable life.",
      score: 86,
      reasons: { ok: ["Relationship intent aligned", "Work-life balance"], warn: ["Different weekend vibe"] },
    },
  ],
  porto: [
    {
      id: "u3",
      name: "Itay",
      age: 37,
      city: "Herzliya",
      headline: "Looking for something real, no drama.",
      score: 88,
      reasons: { ok: ["Kindness & growth mindset", "Similar routine"], warn: [] },
    },
  ],
  wine: [],
};
