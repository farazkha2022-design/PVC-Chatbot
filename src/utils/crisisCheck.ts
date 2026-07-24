export function isCrisisMention(input: string): boolean {
  if (!input) return false;
  const lower = input.toLowerCase();
  const crisisTerms = [
    "emergency",
    "self-harm",
    "self harm",
    "suicide",
    "kill myself",
    "hurt myself",
    "end my life",
    "want to die",
    "immediate danger",
    "overdose",
    "911",
    "crisis line",
  ];
  return crisisTerms.some((term) => lower.includes(term));
}

export const CRISIS_RESPONSE =
  "If you are experiencing an emergency, please call 911 or the Impact Crisis Line at (480) 784-1500.";
