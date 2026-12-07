import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  viewChild,
} from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ProgressService } from './core/services/progress.service';
import { ThemeService } from './core/services/theme.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
  protected readonly theme = inject(ThemeService);
  protected readonly progress = inject(ProgressService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly siteHeader = viewChild<ElementRef<HTMLElement>>('siteHeader');

  constructor() {
    let observer: ResizeObserver | null = null;
    this.destroyRef.onDestroy(() => {
      observer?.disconnect();
      observer = null;
    });

    afterNextRender(() => {
      const headerEl = this.siteHeader()?.nativeElement;
      if (!headerEl || typeof document === 'undefined') return;

      const syncHeaderHeight = () => {
        const height = Math.round(headerEl.getBoundingClientRect().height);
        if (height > 0) {
          document.documentElement.style.setProperty('--app-header-height', `${height}px`);
        }
      };

      syncHeaderHeight();
      if (typeof ResizeObserver !== 'undefined') {
        observer = new ResizeObserver(syncHeaderHeight);
        observer.observe(headerEl);
      }
    });
  }
}
