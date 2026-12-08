import { createHash } from 'node:crypto';

/** SHA-256 hex digest used to persist opaque tokens without storing the raw value. */
export function sha256(value: string): string {
  return createHash('sha256').update(value).digest('hex');
}
