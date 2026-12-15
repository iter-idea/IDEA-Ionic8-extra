import { ChangeDetectionStrategy, Component, computed, inject, input, ViewEncapsulation } from '@angular/core';
import { IDEATranslatePipe, IDEATranslationsService } from '@idea-ionic/common';

/**
 * The mark of a value filled in from an AI function's proposal, next to its field (e.g. in its label) until the entity
 * is saved: the "AI" badge, since IDEA's AI standard wants a proposal marked as such in the UI. Its text is the
 * module's (`IDEA_AI.MARK`), or `text`; it is the mark's tooltip and accessible name.
 */
@Component({
  selector: 'idea-ai-mark',
  imports: [IDEATranslatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styleUrls: ['aiMark.scss'],
  host: { role: 'img', '[attr.aria-label]': 'label()', '[attr.title]': 'label()' },
  template: `<span class="idea-ai-badge" aria-hidden="true">{{ 'IDEA_AI.BADGE' | translate }}</span>`
})
export class IDEAAIMarkComponent {
  /**
   * The mark's text (a translation key or a text), over the module's.
   */
  readonly text = input<string>('IDEA_AI.MARK');

  private _translate = inject(IDEATranslationsService);
  label = computed((): string => this._translate._(this.text()));
}
