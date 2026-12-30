/** Represents a greeting the capability served, as the be contract's `GreetingModel` carries it. */
export interface GreetingModel {
  /** The greeting text. */
  readonly message: string;
  /** When the greeting was served, as an ISO 8601 timestamp (UTC). */
  readonly greetedAtUtc: string;
}
