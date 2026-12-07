import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';

export type ResolvedColorScheme = 'light' | 'dark';

const STORAGE_KEY = 'color-scheme';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly destroyRef = inject(DestroyRef);

  private readonly storedScheme = signal<ResolvedColorScheme | null>(this.readStoredScheme());
  private readonly systemPrefersDark = signal<boolean>(this.readSystemPrefersDark());

  readonly resolvedScheme = computed<ResolvedColorScheme>(() => {
    const stored = this.storedScheme();
    if (stored) return stored;
    return this.systemPrefersDark() ? 'dark' : 'light';
  });

  readonly toggleActionLabel = computed(() =>
    this.resolvedScheme() === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
  );

  constructor() {
    this.syncMetaElement(this.storedScheme());

    if (typeof window !== 'undefined') {
      if (typeof window.matchMedia === 'function') {
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        const onMediaChange = (event: MediaQueryListEvent) => {
          this.systemPrefersDark.set(event.matches);
        };
        mediaQuery.addEventListener('change', onMediaChange);
        this.destroyRef.onDestroy(() => mediaQuery.removeEventListener('change', onMediaChange));
      }

      const onStorage = (event: StorageEvent) => {
        if (event.key === STORAGE_KEY) {
          const next =
            event.newValue === 'light' || event.newValue === 'dark' ? event.newValue : null;
          this.storedScheme.set(next);
          this.syncMetaElement(next);
        }
      };
      window.addEventListener('storage', onStorage);
      this.destroyRef.onDestroy(() => window.removeEventListener('storage', onStorage));
    }
  }

  toggle(): void {
    const target: ResolvedColorScheme = this.resolvedScheme() === 'dark' ? 'light' : 'dark';
    const systemScheme: ResolvedColorScheme = this.systemPrefersDark() ? 'dark' : 'light';

    if (target !== systemScheme) {
      this.storedScheme.set(target);
      this.writeStoredScheme(target);
      this.syncMetaElement(target);
    } else {
      this.storedScheme.set(null);
      this.writeStoredScheme(null);
      this.syncMetaElement(null);
    }
  }

  private readStoredScheme(): ResolvedColorScheme | null {
    try {
      const value = localStorage.getItem(STORAGE_KEY);
      return value === 'light' || value === 'dark' ? value : null;
    } catch {
      return null;
    }
  }

  private writeStoredScheme(value: ResolvedColorScheme | null): void {
    try {
      if (value) {
        localStorage.setItem(STORAGE_KEY, value);
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch {
      // Ignore storage access failures; page theme still updates via <meta>.
    }
  }

  private readSystemPrefersDark(): boolean {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return false;
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  private syncMetaElement(value: ResolvedColorScheme | null): void {
    if (typeof document === 'undefined') return;
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) {
      meta.setAttribute('content', value ?? 'light dark');
    }
  }
}
