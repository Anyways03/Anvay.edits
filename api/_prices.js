// Change your prices here. Nothing else needs editing.
// Visitors in India see the inr price, everyone else sees the usd price.
export const PACKAGES = [
  { id: 'reel', name: 'One reel', inr: 2000, usd: 60, time: 'Ready in about 2 days',
    what: 'Up to 60 seconds. Hook, captions, motion graphics and sound design, with 2 rounds of changes.' },
  { id: 'five', name: 'Five reels', inr: 9000, usd: 270, time: 'Ready within a week',
    what: 'Everything in one reel, five times, in one matching style. Costs 10% less than buying them one by one.' },
  { id: 'long', name: 'One long video', inr: 6000, usd: 200, time: 'Ready in about 4 days',
    what: 'Up to 10 finished minutes for YouTube or a podcast. Pacing, b-roll, graphics, sound clean-up, 2 rounds of changes.' },
  { id: 'month', name: 'A month of reels', inr: 20000, usd: 600, time: 'Three reels a week',
    what: 'Twelve reels over four weeks, with your place in my week held for you. The lowest price per reel.' },
];
export const CUSTOM = { INR: { min: 500, max: 200000 }, USD: { min: 10, max: 3000 } };
