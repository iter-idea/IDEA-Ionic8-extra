import { ChangeDetectionStrategy, Component, input, output, ViewEncapsulation } from '@angular/core';
import { IonButton, IonIcon, IonSkeletonText, IonSpinner } from '@ionic/angular/standalone';
import { IDEATranslatePipe } from '@idea-ionic/common';
import { alertCircleOutline, checkmarkCircleOutline, pauseCircleOutline, timeOutline } from 'ionicons/icons';

import { IDEAAIRequestTracker, IDEAAIRequestState } from './aiRequestTracker';
import { actionOf, hintOf, IDEA_AI_ENDED_WITH_NONE, IDEAAIRequestTexts, statusOf, titleOf } from './aiTexts';
import { IDEAAIRequestView } from './aiRequestView';

/**
 * A field of the proposal, as a request's view shows it: its label from the start, its value once ready.
 */
export interface IDEAAIRequestField {
  /**
   * The field's label: a translation key or a text.
   */
  label: string;
  /**
   * The field's value in the proposal.
   */
  value?: string | number | null;
}

/**
 * The places of the values while the request runs, of different lengths, as values are.
 */
const SKELETON_WIDTHS = ['42%', '28%', '64%', '50%', '36%'];

/**
 * An AI function's request, inline, where the page shows what it is about (e.g. under a file just uploaded), with the
 * "AI" badge in every state. While it runs and once it proposes, a card: the proposal's fields, waiting for their
 * values and then filled in at the same size, to use or ignore, then the proposal used. A request that ended with none
 * takes one line, its hint in the tooltip. Changes are announced (`aria-live`). Its look follows the project's design
 * system through the `--idea-ai-*` tokens and its stable classes (see the module's README).
 */
@Component({
  selector: 'idea-ai-request',
  imports: [IDEATranslatePipe, IonButton, IonIcon, IonSkeletonText, IonSpinner],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrls: ['aiRequest.scss'],
  host: { 'aria-live': 'polite' },
  template: `
    @if (request()?.state(); as state) {
      @if (endedWithNone(state)) {
        <div class="idea-ai-request idea-ai-request--line" [attr.data-state]="state" [title]="hint(state) | translate">
          <span class="idea-ai-badge">{{ 'IDEA_AI.BADGE' | translate }}</span>
          <span class="idea-ai-request-status">
            <ion-icon class="idea-ai-request-status-icon" aria-hidden="true" [icon]="iconOf(state)" />
            {{ status(state) | translate }}
          </span>
          <span class="idea-ai-hidden">{{ hint(state) | translate }}</span>
        </div>
      } @else {
        <div class="idea-ai-request" [attr.data-state]="state">
          <div class="idea-ai-request-header">
            <span class="idea-ai-badge">{{ 'IDEA_AI.BADGE' | translate }}</span>
            <strong class="idea-ai-request-title">{{ title() | translate }}</strong>
            <span class="idea-ai-request-status">
              @if (state === 'pending') {
                <ion-spinner class="idea-ai-request-status-icon" aria-hidden="true" name="dots" />
              } @else if (iconOf(state)) {
                <ion-icon class="idea-ai-request-status-icon" aria-hidden="true" [icon]="iconOf(state)" />
              }
              {{ status(state) | translate }}
            </span>
          </div>
          @if (fields()?.length) {
            <dl class="idea-ai-request-fields">
              @for (field of fields(); track $index) {
                <dt>{{ field.label | translate }}</dt>
                <dd>
                  @if (state === 'pending') {
                    <ion-skeleton-text animated [style.width]="skeletonWidth($index)" />
                  } @else {
                    {{ field.value }}
                  }
                </dd>
              }
            </dl>
          }
          @if (state !== 'pending') {
            <div class="idea-ai-request-content"><ng-content /></div>
          }
          <div class="idea-ai-request-footer">
            @if (state === 'applied') {
              <span class="idea-ai-request-hint">{{ hint(state) | translate }}</span>
            } @else {
              <ion-button class="idea-ai-button" size="small" [disabled]="state === 'pending'" (click)="onUse()">
                {{ action('use') | translate }}
              </ion-button>
              <ion-button
                class="idea-ai-button"
                size="small"
                fill="clear"
                [disabled]="state === 'pending'"
                (click)="request().dismiss()"
              >
                {{ action('dismiss') | translate }}
              </ion-button>
            }
          </div>
        </div>
      }
    }
  `
})
export class IDEAAIRequestComponent extends IDEAAIRequestView {
  /**
   * The request to show.
   */
  readonly request = input<IDEAAIRequestTracker>();
  /**
   * The proposal's fields: their labels while the request runs, then their values. Without them, the proposal's values
   * are the projected content.
   */
  readonly fields = input<IDEAAIRequestField[]>([]);
  /**
   * Texts of the request's own, over the module's (translation keys or texts).
   */
  readonly texts = input<IDEAAIRequestTexts>({});
  /**
   * Icons of the request's own, by state, over the module's (e.g. the ones of the project's design system).
   */
  readonly icons = input<Partial<Record<IDEAAIRequestState, string>>>({});
  /**
   * The proposal, when the user chooses to use it: the page puts it in the form.
   */
  readonly use = output<any>();

  private defaultIcons: Partial<Record<IDEAAIRequestState, string>> = {
    applied: checkmarkCircleOutline,
    slow: timeOutline,
    failed: alertCircleOutline,
    unavailable: pauseCircleOutline,
    tooLarge: alertCircleOutline
  };

  protected currentRequest(): IDEAAIRequestTracker | undefined {
    return this.request();
  }

  endedWithNone(state: IDEAAIRequestState): boolean {
    return IDEA_AI_ENDED_WITH_NONE.includes(state);
  }
  iconOf(state: IDEAAIRequestState): string {
    return this.icons()?.[state] ?? this.defaultIcons[state];
  }
  title(): string {
    return titleOf(this.texts());
  }
  status(state: IDEAAIRequestState): string {
    return statusOf(this.texts(), state);
  }
  hint(state: IDEAAIRequestState): string {
    return hintOf(this.texts(), state);
  }
  action(action: 'use' | 'dismiss'): string {
    return actionOf(this.texts(), action);
  }
  skeletonWidth(index: number): string {
    return SKELETON_WIDTHS[index % SKELETON_WIDTHS.length];
  }
  onUse(): void {
    const proposal = this.request()?.use();
    if (proposal) this.use.emit(proposal);
  }
}
