const USER_SCOPED_KEYS = [
  "resumePromptDecisions",
  "scrollPositions",
  "lastViewedEpisode",
  "extendedSettings",
];

export function clearUserScopedCache() {
  for (const key of USER_SCOPED_KEYS) {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error(`Failed to clear ${key}:`, error);
    }
  }
}

export function getUserScopedKey(baseKey: string, principalId: string): string {
  return `${baseKey}_${principalId}`;
}

export function getResumePromptDecision(
  animeId: string,
  episodeId: string,
  principalId: string,
): boolean | null {
  try {
    const key = getUserScopedKey("resumePromptDecisions", principalId);
    const stored = localStorage.getItem(key);
    if (!stored) return null;

    const decisions = JSON.parse(stored);
    const episodeKey = `${animeId}:${episodeId}`;
    return decisions[episodeKey] ?? null;
  } catch {
    return null;
  }
}

export function setResumePromptDecision(
  animeId: string,
  episodeId: string,
  principalId: string,
  decision: boolean,
) {
  try {
    const key = getUserScopedKey("resumePromptDecisions", principalId);
    const stored = localStorage.getItem(key);
    const decisions = stored ? JSON.parse(stored) : {};

    const episodeKey = `${animeId}:${episodeId}`;
    decisions[episodeKey] = decision;

    localStorage.setItem(key, JSON.stringify(decisions));
  } catch (error) {
    console.error("Failed to save resume prompt decision:", error);
  }
}
