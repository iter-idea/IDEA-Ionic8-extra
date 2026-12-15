import { inject, Injectable } from '@angular/core';
import { ToastController } from '@ionic/angular/standalone';
import { IDEATranslationsService } from '@idea-ionic/common';

import { IDEA_AI_BADGE_ICON } from './aiBadge';
import { IDEAAIRequestTracker, IDEAAIRequestOptions } from './aiRequestTracker';

/**
 * The requests of the AI functions the app follows (see `IDEAAIRequestTracker`).
 */
@Injectable({ providedIn: 'root' })
export class IDEAAIRequestsService {
  private _toast = inject(ToastController);
  private _translate = inject(IDEATranslationsService);

  /**
   * A request to follow, through the project's calls to make it and to ask where it stands. Its views show it where
   * they are; when its proposal gets ready with none of them in sight (the page scrolled, or left), a toast says so, in
   * a corner of the screen.
   */
  track<P = any>(options: IDEAAIRequestOptions<P>): IDEAAIRequestTracker<P> {
    return new IDEAAIRequestTracker<P>(options, request => this.toastReady(request));
  }

  private async toastReady(request: IDEAAIRequestTracker): Promise<void> {
    const subject = request.options.subject ? this._translate._(request.options.subject) : null;
    const message = subject
      ? this._translate._('IDEA_AI.TOAST_READY_FOR', { subject })
      : this._translate._('IDEA_AI.TOAST_READY');
    const buttons = [{ text: this._translate._('IDEA_AI.CLOSE'), role: 'cancel' }];
    if (request.options.open)
      buttons.unshift({ text: this._translate._('IDEA_AI.OPEN'), role: 'open', handler: request.options.open } as any);
    const toast = await this._toast.create({
      message,
      icon: IDEA_AI_BADGE_ICON,
      duration: 10_000,
      position: 'bottom',
      cssClass: 'idea-ai-toast',
      buttons
    });
    // in a corner, out of the way of the page's own actions; the project's theme may move or resize it
    toast.style.setProperty('--start', themeToken('--idea-ai-toast-start', 'auto'));
    toast.style.setProperty('--end', themeToken('--idea-ai-toast-end', '16px'));
    toast.style.setProperty('--width', themeToken('--idea-ai-toast-width', 'min(400px, calc(100% - 32px))'));
    // the toast's own text colour by default: the primary of a theme may not read on its background
    toast.style.setProperty('--button-color', themeToken('--idea-ai-toast-button-color', 'var(--color)'));
    await toast.present();
  }
}

/**
 * A token of the project's theme, set on the document's root, or the module's default.
 */
const themeToken = (name: string, fallback: string): string =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
