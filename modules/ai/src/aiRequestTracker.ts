import { signal } from '@angular/core';
import { AIRequest, AISkipReason } from 'idea-toolbox';

/**
 * Where a request stands, as its views show it: running, its proposal ready to use, the proposal used, taking longer
 * than expected, or why there's none (nothing to propose, the function not available, a file too large).
 */
export type IDEAAIRequestState = 'pending' | 'ready' | 'applied' | 'slow' | 'failed' | 'unavailable' | 'tooLarge';

export interface IDEAAIRequestOptions<P = any> {
  /**
   * Make the request of a key through the project's API (e.g. an action of the resource of the entity it serves): it
   * answers the request, the same for a key already requested.
   */
  request: (key: string) => Promise<AIRequest>;
  /**
   * Ask where the request of a key stands, through the project's API, never making it: none for a key never requested.
   */
  get: (key: string) => Promise<AIRequest | null>;
  /**
   * The proposal, from the request's output (default: the output as it is).
   */
  toProposal?: (output: any) => P;
  /**
   * Whether a proposal holds nothing to use (default: none of its values is set): its request ends as `failed`.
   */
  isEmpty?: (proposal: P) => boolean;
  /**
   * What the request is about, as the toast names it: a translation key or a text (e.g. `the cover`).
   */
  subject?: string;
  /**
   * What the toast's button does, when the proposal gets ready with no view of the request in sight (e.g. back to the
   * page that started it): without it, the toast only tells.
   */
  open?: () => void;
  /**
   * How often to ask where the request stands (default: every 3 seconds), and for how long at most (default: 2
   * minutes).
   */
  pollMs?: number;
  maxWaitMs?: number;
}

const DEFAULT_POLL_MS = 3000;
const DEFAULT_MAX_WAIT_MS = 120_000;
/**
 * How long the views have to say they're in sight, once a proposal gets ready.
 */
const IN_SIGHT_CHECK_MS = 300;

/**
 * An AI function's request that the app follows: made (`start`) or found again (`resume`), asked where it stands until
 * it settles, and shown by this module's views (`idea-ai-request`, `idea-ai-chip`, `idea-ai-mark`). A request is a
 * help: what goes wrong becomes a state, never an error, and a call to the API that fails is made again at the next
 * round, within the wait. Create it with `IDEAAIRequestsService.track`.
 */
export class IDEAAIRequestTracker<P = any> {
  /**
   * Where the request stands; `null` while there is nothing to show.
   */
  readonly state = signal<IDEAAIRequestState | null>(null);
  /**
   * The proposal, once ready.
   */
  readonly proposal = signal<P | null>(null);
  /**
   * The key followed: an answer about another key (an earlier upload) is ignored.
   */
  readonly key = signal<string | null>(null);

  private timer: ReturnType<typeof setTimeout>;
  /**
   * The key whose proposal the user ignored: resuming it doesn't bring it back.
   */
  private dismissedKey: string | null = null;
  private visibleViews = new Set<object>();

  constructor(
    readonly options: IDEAAIRequestOptions<P>,
    private onReadyOutOfSight?: (request: IDEAAIRequestTracker<P>) => void
  ) {}

  /**
   * Make the request of a key (e.g. for a file just uploaded), then follow it.
   */
  async start(key: string): Promise<void> {
    this.stop();
    this.dismissedKey = null;
    this.key.set(key);
    this.state.set('pending');
    try {
      this.show(key, await this.options.request(key), Date.now());
    } catch {
      if (this.key() === key) this.state.set('unavailable');
    }
  }

  /**
   * Find the request of a key again (e.g. back to editing an entity), never making it: a request made moments ago, or
   * a proposal no save has used yet, is worth showing; a request that ended with nothing to propose, or one stuck since
   * long, isn't.
   */
  async resume(key: string): Promise<void> {
    this.stop();
    if (!key || key === this.dismissedKey) return;
    this.key.set(key);
    try {
      const request = await this.options.get(key);
      const queuedAt = request ? new Date(request.createdAt).getTime() : 0;
      const isRecent = request?.isPending() && Date.now() - queuedAt < this.maxWaitMs;
      const isUnused = request?.isDone() && !request.outcome && !this.isEmpty(this.toProposal(request.output));
      if (isRecent || isUnused) this.show(key, request, queuedAt);
    } catch {
      // resuming is a help: without it, the page works as always
    }
  }

  /**
   * Stop following the request, and show nothing more of it (e.g. once the entity is saved, or the page left).
   */
  stop(): void {
    clearTimeout(this.timer);
    this.key.set(null);
    this.state.set(null);
    this.proposal.set(null);
  }

  /**
   * The proposal, to put in the form: the request shows it as used, until it stops.
   */
  use(): P | null {
    const proposal = this.proposal();
    if (proposal) this.state.set('applied');
    return proposal;
  }

  /**
   * Show nothing more of the request: its proposal isn't wanted.
   */
  dismiss(): void {
    clearTimeout(this.timer);
    // an answer still on its way is about a key no longer followed: it shows nothing
    this.dismissedKey = this.key();
    this.key.set(null);
    this.state.set(null);
    this.proposal.set(null);
  }

  /**
   * Whether a view of the request is in sight: a proposal that gets ready while the user waits, with none in sight, is
   * told with a toast.
   */
  setViewVisible(view: object, visible: boolean): void {
    if (visible) this.visibleViews.add(view);
    else this.visibleViews.delete(view);
  }

  private get maxWaitMs(): number {
    return this.options.maxWaitMs ?? DEFAULT_MAX_WAIT_MS;
  }
  private toProposal(output: any): P {
    return this.options.toProposal ? this.options.toProposal(output) : output;
  }
  private isEmpty(proposal: P): boolean {
    if (this.options.isEmpty) return this.options.isEmpty(proposal);
    if (proposal === null || proposal === undefined) return true;
    if (typeof proposal !== 'object') return proposal === ('' as any);
    return Object.values(proposal).every(x => x === null || x === undefined || x === '');
  }

  private show(key: string, request: AIRequest | null, since: number, waited = false): void {
    if (this.key() !== key) return;
    // a request gone while followed (its record expired) has nothing more to tell
    if (!request) return this.state.set('unavailable');
    if (request.isPending()) {
      if (Date.now() - since > this.maxWaitMs) return this.state.set('slow');
      this.state.set('pending');
      clearTimeout(this.timer);
      this.timer = setTimeout(() => this.poll(key, since), this.options.pollMs ?? DEFAULT_POLL_MS);
      return;
    }
    if (request.isDone()) {
      const proposal = this.toProposal(request.output);
      if (this.isEmpty(proposal)) return this.state.set('failed');
      this.proposal.set(proposal);
      this.state.set('ready');
      // a proposal ready at once is where the user just looked; one ready after a wait may be out of sight
      if (waited) setTimeout(() => this.tellIfOutOfSight(key), IN_SIGHT_CHECK_MS);
      return;
    }
    if (request.isUnavailable()) return this.state.set('unavailable');
    if (request.skipReason === AISkipReason.TOO_LARGE) return this.state.set('tooLarge');
    this.state.set('failed');
  }

  private tellIfOutOfSight(key: string): void {
    if (this.key() === key && this.state() === 'ready' && !this.visibleViews.size) this.onReadyOutOfSight?.(this);
  }

  private async poll(key: string, since: number): Promise<void> {
    try {
      this.show(key, await this.options.get(key), since, true);
    } catch {
      if (this.key() !== key) return;
      if (Date.now() - since > this.maxWaitMs) return this.state.set('unavailable');
      clearTimeout(this.timer);
      this.timer = setTimeout(() => this.poll(key, since), this.options.pollMs ?? DEFAULT_POLL_MS);
    }
  }
}
