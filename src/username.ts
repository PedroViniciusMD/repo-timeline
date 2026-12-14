export const MAX_USERNAME_LENGTH = 39

// GitHub usernames: letters, digits and hyphens, no hyphen at the start or end, up to 39 chars.
const USERNAME_PATTERN = new RegExp(`^[a-z\\d](?:[a-z\\d-]{0,${MAX_USERNAME_LENGTH - 2}}[a-z\\d])?$`, 'i')

export type UsernameCheck = 'ok' | 'empty' | 'invalid'

/** Trims the input and drops a leading "@" (people often type "@octocat"). */
export function normalizeUsername(input: string): string {
  return input.trim().replace(/^@/, '')
}

/**
 * Caps what can be typed in the field at MAX_USERNAME_LENGTH characters, not counting
 * leading spaces or a leading "@" (they are removed by normalizeUsername anyway).
 */
export function limitUsernameInput(input: string): string {
  const prefixLength = /^\s*@?/.exec(input)?.[0].length ?? 0
  return input.slice(0, prefixLength + MAX_USERNAME_LENGTH)
}

export function checkUsername(username: string): UsernameCheck {
  if (!username) return 'empty'
  return USERNAME_PATTERN.test(username) ? 'ok' : 'invalid'
}
