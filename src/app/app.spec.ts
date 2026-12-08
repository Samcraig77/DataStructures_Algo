import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';
import { ProgressService } from './core/services/progress.service';

describe('App', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes)],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render AlgoPane primary navigation and SVG logo', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('header')?.textContent).toContain('AlgoPane');
    expect(compiled.querySelector('header a svg')).not.toBeNull();
    expect(compiled.querySelector('nav')?.textContent).toContain('Problems');
  });

  it('navigates across Dashboard, Explorer, and Problems without hanging', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    const progress = TestBed.inject(ProgressService);
    progress.resetAll();

    const hops: { commands: string[]; expectedHeading: string }[] = [
      { commands: [''], expectedHeading: 'Junior SWE Interview Readiness' },
      { commands: ['/problems'], expectedHeading: 'Problem Explorer' },
      { commands: ['/problem', 'two-sum'], expectedHeading: 'Two Sum' },
      { commands: ['/problem', 'valid-parentheses'], expectedHeading: 'Valid Parentheses' },
      { commands: ['/problem', 'reverse-linked-list'], expectedHeading: 'Reverse Linked List' },
      { commands: ['/problem', 'invert-binary-tree'], expectedHeading: 'Invert Binary Tree' },
      { commands: ['/problem', 'number-of-islands'], expectedHeading: 'Number of Islands' },
      { commands: ['/problem', 'climbing-stairs'], expectedHeading: 'Climbing Stairs' },
      { commands: ['/problem', 'merge-intervals'], expectedHeading: 'Merge Intervals' },
      { commands: [''], expectedHeading: 'Junior SWE Interview Readiness' },
    ];

    for (const hop of hops) {
      const ok = await router.navigate(hop.commands);
      expect(ok).toBe(true);
      fixture.detectChanges();
      await fixture.whenStable();
      const h1 = (fixture.nativeElement as HTMLElement).querySelector('h1');
      expect(h1?.textContent).toContain(hop.expectedHeading);
    }

    expect(progress.getProgress('two-sum').mastery).toBe('visualized');
    expect(progress.getProgress('valid-parentheses').mastery).toBe('visualized');
  });

  it('shows Problem Brief on both Visualizer Studio and Understanding Journal tabs', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);

    await router.navigate(['/problem', 'two-sum']);
    fixture.detectChanges();
    await fixture.whenStable();

    const host = fixture.nativeElement as HTMLElement;
    expect(host.textContent).toContain('Problem Brief');
    expect(host.textContent).toContain('indices of the two numbers that add up to target');

    const journalTab = Array.from(host.querySelectorAll('[role="tab"]')).find((el) =>
      el.textContent?.includes('Understanding Journal')
    ) as HTMLButtonElement | undefined;
    expect(journalTab).toBeDefined();
    journalTab!.click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(host.textContent).toContain('Problem Brief');
    expect(host.textContent).toContain('indices of the two numbers that add up to target');
  });

  it('switches to Python code tab cleanly in workspace', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);

    await router.navigate(['/problem', 'climbing-stairs']);
    fixture.detectChanges();
    await fixture.whenStable();

    const host = fixture.nativeElement as HTMLElement;
    const pyButton = Array.from(host.querySelectorAll('button')).find((b) =>
      b.textContent?.trim() === 'Python'
    );
    expect(pyButton).toBeDefined();
    pyButton!.click();
    fixture.detectChanges();

    expect(host.textContent).toContain('for _ in range(3, n + 1)');

    const codePre = host.querySelector('app-code-state-panel ol li pre');
    expect(codePre?.className).toContain('whitespace-pre-wrap');
    expect(codePre?.className).toContain('min-w-0');
  });

  it('navigates across Behavioral Studio and System Design Studio cleanly', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    const host = fixture.nativeElement as HTMLElement;

    await router.navigate(['/behavioral']);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(host.querySelector('h1')?.textContent).toContain('Behavioral Interview Studio');

    const storyBankTab = Array.from(host.querySelectorAll('[role="tab"]')).find((el) =>
      el.textContent?.includes('STAR-L Story Bank')
    ) as HTMLButtonElement | undefined;
    expect(storyBankTab).toBeDefined();
    storyBankTab!.click();
    fixture.detectChanges();
    expect(host.textContent).toContain('8-Theme Story Coverage Matrix');

    await router.navigate(['/system-design']);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(host.querySelector('h1')?.textContent).toContain('System Design Studio');

    await router.navigate(['/system-design', 'url-shortener']);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(host.querySelector('h1')?.textContent).toContain('URL Shortener');

    const growthBtn = Array.from(host.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Stage 2: Growth')
    );
    expect(growthBtn).toBeDefined();
    growthBtn!.click();
    fixture.detectChanges();
    expect(host.textContent).toContain('Redis Cache');
  });

  it('renders Foundations route and supports switching to Algorithms & Python', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    const host = fixture.nativeElement as HTMLElement;

    await router.navigate(['/foundations']);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(host.querySelector('h1')?.textContent).toContain(
      'Data Structures & Algorithms Foundations'
    );
    expect(
      host.querySelector('.foundations-lang-sticky [aria-label="Reference code language"]')
    ).not.toBeNull();
    expect(host.textContent).toContain('Binary Min-Heap / Priority Queue');

    const algoTab = Array.from(host.querySelectorAll('[role="tab"]')).find((el) =>
      el.textContent?.includes('Algorithms & Patterns')
    ) as HTMLButtonElement | undefined;
    expect(algoTab).toBeDefined();
    algoTab!.click();
    fixture.detectChanges();
    expect(host.textContent).toContain('Hash Map Complement & Frequency Counting');

    const pyBtn = Array.from(host.querySelectorAll('button')).find(
      (b) => b.textContent?.trim() === 'Python'
    );
    expect(pyBtn).toBeDefined();
    pyBtn!.click();
    fixture.detectChanges();
    expect(host.textContent).toContain('def two_sum(');
  });

  it('opens Practice Code tab in workspace and keeps Problem Brief visible', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    const host = fixture.nativeElement as HTMLElement;

    await router.navigate(['/problem', 'two-sum']);
    fixture.detectChanges();
    await fixture.whenStable();

    const practiceTab = Array.from(host.querySelectorAll('[role="tab"]')).find((el) =>
      el.textContent?.includes('Practice Code')
    ) as HTMLButtonElement | undefined;
    expect(practiceTab).toBeDefined();
    practiceTab!.click();
    fixture.detectChanges();
    await fixture.whenStable();

    expect(host.textContent).toContain('Problem Brief');
    expect(host.textContent).toContain('Test Suite (3 Cases)');
    expect(host.textContent).toContain('How to Create the Data Structure');
  });
});
