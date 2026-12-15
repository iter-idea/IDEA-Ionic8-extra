import { ChangeDetectionStrategy, Component, input, output, signal, ViewEncapsulation } from '@angular/core';
import { IonChip, IonIcon, IonLabel, IonPopover, IonSpinner } from '@ionic/angular/standalone';
import { IDEATranslatePipe } from '@idea-ionic/common';
import { alertCircleOutline, checkmarkCircleOutline, pauseCircleOutline, timeOutline } from 'ionicons/icons';

import { IDEAAIRequestTracker, IDEAAIRequestState } from './aiRequestTracker';
import { IDEAAIRequestComponent, IDEAAIRequestField } from './aiRequest.component';
import { IDEAAIRequestTexts } from './aiTexts';
import { IDEAAIRequestView } from './aiRequestView';

/**
 * An AI function's request in a chip, where a page has little room (e.g. a toolbar, a list's row): the "AI" badge and
 * its state in a word, and the request in full in a popover, with its proposal to use or ignore. The short texts are
 * the module's (`IDEA_AI.CHIP.*`); the popover's follow `texts`. The chip is Ionic's, skinned by the project's theme.
 */
@Component({
  selector: 'idea-ai-chip',
  imports: [IDEATranslatePipe, IonChip, IonIcon, IonLabel, IonPopover, IonSpinner, IDEAAIRequestComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrls: ['aiChip.scss'],
  host: { 'aria-live': 'polite' },
  template: `
    @if (request()?.state(); as state) {
      <ion-chip
        class="idea-ai-chip"
        role="button"
        tabindex="0"
        [attr.data-state]="state"
        [color]="state === 'ready' || state === 'applied' ? 'primary' : undefined"
        [outline]="state !== 'ready'"
        [attr.aria-haspopup]="'dialog'"
        (click)="openPopover($event)"
        (keydown.enter)="openPopover($event)"
        (keydown.space)="$event.preventDefault(); openPopover($event)"
      >
        <span class="idea-ai-badge">{{ 'IDEA_AI.BADGE' | translate }}</span>
        @if (state === 'pending') {
          <ion-spinner class="idea-ai-chip-icon" aria-hidden="true" name="dots" />
        } @else if (iconOf(state)) {
          <ion-icon class="idea-ai-chip-icon" aria-hidden="true" [icon]="iconOf(state)" />
        }
        <ion-label>{{ 'IDEA_AI.CHIP.' + chipKeys[state] | translate }}</ion-label>
      </ion-chip>
    }
    <!-- out of the chip's @if: a popover unmounted while open leaves the page hidden to screen readers -->
    <ion-popover
      class="idea-ai-popover"
      [isOpen]="isOpen() && !!request()?.state()"
      [event]="openedBy()"
      (didDismiss)="isOpen.set(false)"
    >
      <ng-template>
        <idea-ai-request
          [request]="request()"
          [fields]="fields()"
          [texts]="texts()"
          [icons]="icons()"
          (use)="onUse($event)"
        >
          <ng-content />
        </idea-ai-request>
      </ng-template>
    </ion-popover>
  `
})
export class IDEAAIChipComponent extends IDEAAIRequestView {
  /**
   * The request to show.
   */
  readonly request = input<IDEAAIRequestTracker>();
  /**
   * The proposal's fields, for the popover (see `idea-ai-request`).
   */
  readonly fields = input<IDEAAIRequestField[]>([]);
  /**
   * Texts of the request's own for the popover, over the module's (translation keys or texts).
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

  isOpen = signal(false);
  openedBy = signal<Event>(null);

  private defaultIcons: Partial<Record<IDEAAIRequestState, string>> = {
    applied: checkmarkCircleOutline,
    slow: timeOutline,
    failed: alertCircleOutline,
    unavailable: pauseCircleOutline,
    tooLarge: alertCircleOutline
  };
  chipKeys: Record<IDEAAIRequestState, string> = {
    pending: 'PENDING',
    ready: 'READY',
    applied: 'APPLIED',
    slow: 'SLOW',
    failed: 'FAILED',
    unavailable: 'UNAVAILABLE',
    tooLarge: 'TOO_LARGE'
  };

  protected currentRequest(): IDEAAIRequestTracker | undefined {
    return this.request();
  }

  iconOf(state: IDEAAIRequestState): string {
    return this.icons()?.[state] ?? this.defaultIcons[state];
  }
  openPopover(event: Event): void {
    this.openedBy.set(event);
    this.isOpen.set(true);
  }
  onUse(proposal: any): void {
    this.isOpen.set(false);
    this.use.emit(proposal);
  }
}
