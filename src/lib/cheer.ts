const CHEERS = [
  'Nicely done!',
  'Good job!',
  'Strong work!',
  'Crushed it!',
  'Well earned!',
  'Solid session!',
  'Great effort!',
  'That is a wrap!',
  'Another one in the books!',
  'Way to show up!',
  'Look at you go!',
  'Stronger every day!',
];

/** A congratulation for a finished workout. Picked from the finish time, so it varies by workout but stays put on screen. */
export function cheerFor(completedAt: number): string {
  return CHEERS[Math.abs(Math.floor(completedAt / 1000)) % CHEERS.length];
}

export const CHEER_COUNT = CHEERS.length;
