import "server-only";

import type { ToyPassport } from "./toys";

// Stand-in records for building the UI. Replace with Supabase queries.
export const SAMPLE_TOYS: Record<string, ToyPassport> = {
  // A toy that has travelled: /toy/k7m2xq
  k7m2xq: {
    name: "Forest Friends",
    kind: "jigsaw",
    pieces: 16,
    ageMin: 3,
    idPrefix: "SP-JIG-016",
    story:
      "A wooden jigsaw of a fox, an owl and a hedgehog under the old oak. It has been built on living-room floors in three homes, and it is ready for its next family.",
    owners: [
      { firstName: "Amaya", town: "Colombo", month: "2026-08" },
      { firstName: "Ravi", town: "Kandy", month: "2026-10" },
      { firstName: "Hana", town: "Galle", month: "2026-11" },
    ],
    messages: [
      {
        id: "m3",
        firstName: "Hana",
        town: "Galle",
        month: "2026-11",
        text: "My son always starts with the owl's eyes. One piece has a tiny chip on the corner, it still fits.",
      },
      {
        id: "m2",
        firstName: "Ravi",
        town: "Kandy",
        month: "2026-10",
        text: "We did this one every night before bed for a month. Look for the hedgehog hiding behind the roots.",
      },
    ],
  },

  // A first scan, before anyone has logged it: /toy/p4d9wn
  p4d9wn: {
    name: "Busy Harbour",
    kind: "jigsaw",
    pieces: 30,
    ageMin: 4,
    idPrefix: "SP-JIG-030",
    story:
      "Boats, cranes and a lighthouse keeper with a very long ladder. This puzzle is just starting its journey.",
    owners: [],
    messages: [],
  },
};
