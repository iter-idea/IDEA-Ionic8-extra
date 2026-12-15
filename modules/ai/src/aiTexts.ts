import { IDEAAIRequestState } from './aiRequestTracker';

/**
 * The texts of a request's views, over the module's own (`IDEA_AI.*`): translation keys or texts, for a request that
 * wants words of its own (e.g. "Reading the delivery note…").
 */
export interface IDEAAIRequestTexts {
  /**
   * The title of the card: the request running, its proposal ready or used.
   */
  title?: string;
  /**
   * Where the request stands, in a few words, by state.
   */
  status?: Partial<Record<IDEAAIRequestState, string>>;
  /**
   * What to do about it, by state: under the proposal used, the tooltip of a request that ended with none.
   */
  hint?: Partial<Record<IDEAAIRequestState, string>>;
  /**
   * The actions on the proposal.
   */
  use?: string;
  dismiss?: string;
}

/**
 * The states of a request that ended with no proposal: nothing to do on it but fill in the fields by hand, so its
 * views take one line, with its hint in the tooltip.
 */
export const IDEA_AI_ENDED_WITH_NONE: IDEAAIRequestState[] = ['slow', 'failed', 'unavailable', 'tooLarge'];

const STATE_KEYS: Record<IDEAAIRequestState, string> = {
  pending: 'PENDING',
  ready: 'READY',
  applied: 'APPLIED',
  slow: 'SLOW',
  failed: 'FAILED',
  unavailable: 'UNAVAILABLE',
  tooLarge: 'TOO_LARGE'
};

export const titleOf = (texts: IDEAAIRequestTexts): string => texts?.title ?? 'IDEA_AI.TITLE';
export const statusOf = (texts: IDEAAIRequestTexts, state: IDEAAIRequestState): string =>
  texts?.status?.[state] ?? `IDEA_AI.STATUS.${STATE_KEYS[state]}`;
export const hintOf = (texts: IDEAAIRequestTexts, state: IDEAAIRequestState): string =>
  texts?.hint?.[state] ?? `IDEA_AI.HINT.${STATE_KEYS[state]}`;
export const actionOf = (texts: IDEAAIRequestTexts, action: 'use' | 'dismiss'): string =>
  texts?.[action] ?? `IDEA_AI.${action.toUpperCase()}`;
