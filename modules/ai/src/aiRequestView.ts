import { AfterViewInit, Directive, effect, ElementRef, inject, input, OnDestroy } from '@angular/core';

import { IDEAAIRequestTracker } from './aiRequestTracker';

/**
 * What a view of a request shares: it tells the request when it is in sight, for the toast of a proposal that gets
 * ready with no view in sight. Without `IntersectionObserver`, a view counts as in sight (no toast).
 */
@Directive()
export abstract class IDEAAIRequestView implements AfterViewInit, OnDestroy {
  protected abstract currentRequest(): IDEAAIRequestTracker | undefined;

  private host = inject(ElementRef);
  private observer: IntersectionObserver;
  private inSight = false;

  constructor() {
    effect(onCleanup => {
      const request = this.currentRequest();
      request?.setViewVisible(this, this.inSight);
      onCleanup(() => request?.setViewVisible(this, false));
    });
  }
  ngAfterViewInit(): void {
    if (typeof IntersectionObserver === 'undefined') {
      this.inSight = true;
      this.currentRequest()?.setViewVisible(this, true);
      return;
    }
    this.observer = new IntersectionObserver(([entry]) => {
      this.inSight = entry.isIntersecting;
      this.currentRequest()?.setViewVisible(this, this.inSight);
    });
    this.observer.observe(this.host.nativeElement);
  }
  ngOnDestroy(): void {
    this.observer?.disconnect();
    this.currentRequest()?.setViewVisible(this, false);
  }
}

/**
 * Any element as a view of a request: a project that shows a request with its own design system's components (e.g. its
 * notice, driven by `state()` and `proposal()`) marks the element, so that the request knows when it is in sight and
 * the toast follows as with the module's views.
 */
@Directive({ selector: '[ideaAIRequestView]' })
export class IDEAAIRequestViewDirective extends IDEAAIRequestView {
  /**
   * The request the element shows.
   */
  readonly request = input<IDEAAIRequestTracker>(undefined, { alias: 'ideaAIRequestView' });

  protected currentRequest(): IDEAAIRequestTracker | undefined {
    return this.request();
  }
}
