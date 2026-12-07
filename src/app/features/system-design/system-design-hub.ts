import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { Company } from '../../core/models/problem.model';
import {
  SD_MASTERY_LABELS,
  SystemDesignMastery,
  SystemDesignTier,
} from '../../core/models/system-design.model';
import { PrepProgressService } from '../../core/services/prep-progress.service';
import { CompanyBadgeComponent } from '../../shared/badges';
import { SYSTEM_BUILDING_BLOCKS, SYSTEM_DESIGN_TOPICS } from './system-design.data';

@Component({
  selector: 'app-system-design-hub',
  imports: [RouterLink, CompanyBadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-8">
      <div class="flex flex-wrap items-start justify-between gap-4">
        <div class="max-w-3xl space-y-1.5">
          <h1 id="main-content" tabindex="-1" class="text-2xl font-extrabold tracking-tight text-ink">
            System Design Studio
          </h1>
          <p class="text-sm text-ink-secondary">
            Learn how Google, Microsoft, and Amazon systems evolve from a single-server MVP to high-scale distributed architectures, with step-by-step request flows and trade-off quizzes.
          </p>
        </div>

        <div class="rounded-xl border border-border-subtle bg-surface px-4 py-2.5 text-right">
          <div class="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Architectures Ready
          </div>
          <div class="font-mono text-lg font-extrabold text-ink">
            {{ prep.systemDesignStats().readyCount }} / {{ topics.length }}
          </div>
        </div>
      </div>

      <!-- Junior 4-Step System Design Framework -->
      <section aria-labelledby="framework-heading" class="space-y-3">
        <h2 id="framework-heading" class="text-base font-bold text-ink">
          4-Step Junior System Design Framework (~35–45 min)
        </h2>
        <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div class="rounded-xl border border-border-subtle bg-surface p-3.5">
            <div class="text-xs font-bold text-accent">1. Clarify & Scope (5m)</div>
            <p class="mt-1 text-xs text-ink-secondary">
              Confirm core features, read/write ratio, and rough scale before drawing boxes.
            </p>
          </div>
          <div class="rounded-xl border border-border-subtle bg-surface p-3.5">
            <div class="text-xs font-bold text-accent">2. APIs & Data Model (8m)</div>
            <p class="mt-1 text-xs text-ink-secondary">
              Sketch 2–3 REST/WS endpoints and main tables/keys (SQL vs NoSQL choice).
            </p>
          </div>
          <div class="rounded-xl border border-border-subtle bg-surface p-3.5">
            <div class="text-xs font-bold text-accent">3. High-Level MVP (10m)</div>
            <p class="mt-1 text-xs text-ink-secondary">
              Draw Client → API → DB working end-to-end first, then trace write & read paths.
            </p>
          </div>
          <div class="rounded-xl border border-border-subtle bg-surface p-3.5">
            <div class="text-xs font-bold text-accent">4. Bottlenecks & Trade-offs (15m)</div>
            <p class="mt-1 text-xs text-ink-secondary">
              Add Cache, Queues, Sharding, or CDN only when explaining which bottleneck it solves.
            </p>
          </div>
        </div>
      </section>

      <!-- Filters -->
      <section aria-label="Filter system design topics" class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-1.5" role="group" aria-label="Company filter">
          @for (comp of companyOptions; track comp) {
            <button
              type="button"
              (click)="selectedCompany.set(comp)"
              [attr.aria-pressed]="selectedCompany() === comp"
              class="rounded-lg border px-3 py-1.5 text-xs font-semibold transition"
              [class]="
                selectedCompany() === comp
                  ? 'border-accent bg-accent text-white'
                  : 'border-border-subtle bg-surface text-ink-secondary hover:border-border-strong'
              "
            >
              {{ comp === 'ALL' ? 'All Companies' : comp }}
            </button>
          }
        </div>

        <div class="flex flex-wrap items-center gap-1.5" role="group" aria-label="Tier filter">
          @for (tier of tierOptions; track tier) {
            <button
              type="button"
              (click)="selectedTier.set(tier)"
              [attr.aria-pressed]="selectedTier() === tier"
              class="rounded-lg border px-3 py-1.5 text-xs font-semibold transition"
              [class]="
                selectedTier() === tier
                  ? 'border-accent bg-accent-soft text-accent-ink'
                  : 'border-border-subtle bg-surface text-ink-secondary hover:border-border-strong'
              "
            >
              {{ tier === 'ALL' ? 'All Tiers' : tier }}
            </button>
          }
        </div>
      </section>

      <!-- Case Study Cards -->
      <section aria-labelledby="cases-heading" class="space-y-3">
        <h2 id="cases-heading" class="text-lg font-bold text-ink">
          Interactive Architecture Case Studies ({{ filteredTopics().length }})
        </h2>
        <div class="grid gap-4 md:grid-cols-2">
          @for (topic of filteredTopics(); track topic.id) {
            <article class="flex flex-col justify-between gap-4 rounded-xl border border-border-subtle bg-surface p-5">
              <div class="space-y-2.5">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div class="flex flex-wrap items-center gap-1.5">
                    @for (c of topic.companies; track $index) {
                      <app-company-badge [company]="c" />
                    }
                    <span class="rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-semibold text-ink-secondary">
                      {{ topic.tier }}
                    </span>
                  </div>

                  <span
                    class="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                    [class]="masteryPillClass(getMastery(topic.id))"
                  >
                    {{ masteryLabels[getMastery(topic.id)] }}
                  </span>
                </div>

                <h3 class="text-base font-extrabold text-ink">{{ topic.title }}</h3>
                <p class="text-sm leading-relaxed text-ink-secondary">{{ topic.summary }}</p>

                <div class="flex flex-wrap gap-1.5 pt-1">
                  @for (stage of topic.stages; track stage.id) {
                    <span class="rounded-md border border-border-subtle bg-muted px-2 py-0.5 text-[11px] font-medium text-ink-muted">
                      {{ stage.label }}
                    </span>
                  }
                </div>
              </div>

              <a
                [routerLink]="['/system-design', topic.id]"
                class="inline-flex min-h-[38px] items-center justify-center rounded-lg bg-accent px-4 text-xs font-semibold text-white transition hover:bg-accent-strong"
              >
                Launch Interactive Architecture →
              </a>
            </article>
          }
        </div>
      </section>

      <!-- Core Building Blocks Cheat Sheet -->
      <section aria-labelledby="blocks-heading" class="space-y-3">
        <h2 id="blocks-heading" class="text-lg font-bold text-ink">
          6 Core Building Blocks (Junior Cheat Sheet)
        </h2>
        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          @for (b of buildingBlocks; track b.name) {
            <article class="rounded-xl border border-border-subtle bg-surface p-4 space-y-2">
              <h3 class="text-sm font-bold text-ink">{{ b.name }}</h3>
              <p class="text-xs text-ink-secondary">
                <strong class="text-ink">When:</strong> {{ b.whenToUse }}
              </p>
              <p class="text-xs text-ink-secondary">
                <strong class="text-ink">Solves:</strong> {{ b.problemSolved }}
              </p>
              <p class="text-xs text-warning">
                <strong>Trade-off:</strong> {{ b.keyTradeOff }}
              </p>
            </article>
          }
        </div>
      </section>
    </div>
  `,
})
export class SystemDesignHubComponent {
  private readonly route = inject(ActivatedRoute);
  protected readonly prep = inject(PrepProgressService);

  protected readonly topics = SYSTEM_DESIGN_TOPICS;
  protected readonly buildingBlocks = SYSTEM_BUILDING_BLOCKS;
  protected readonly masteryLabels = SD_MASTERY_LABELS;
  protected readonly companyOptions: ('ALL' | Company)[] = ['ALL', 'Google', 'Microsoft', 'Amazon'];
  protected readonly tierOptions: ('ALL' | SystemDesignTier)[] = [
    'ALL',
    'Foundational',
    'Core Junior',
    'Stretch',
  ];

  private readonly initialCompany = toSignal(
    this.route.queryParamMap.pipe(map((q) => q.get('company'))),
    { initialValue: null }
  );

  protected readonly selectedCompany = signal<'ALL' | Company>('ALL');
  protected readonly selectedTier = signal<'ALL' | SystemDesignTier>('ALL');

  protected readonly filteredTopics = computed(() => {
    const company = this.selectedCompany();
    const tier = this.selectedTier();
    return this.topics.filter((t) => {
      if (company !== 'ALL' && !t.companies.includes(company)) return false;
      if (tier !== 'ALL' && t.tier !== tier) return false;
      return true;
    });
  });

  constructor() {
    const comp = this.initialCompany();
    if (comp === 'Google' || comp === 'Microsoft' || comp === 'Amazon') {
      this.selectedCompany.set(comp);
    }
  }

  protected getMastery(topicId: string): SystemDesignMastery {
    return this.prep.getSystemDesignProgress(topicId).mastery;
  }

  protected masteryPillClass(mastery: SystemDesignMastery): string {
    switch (mastery) {
      case 'interview-ready':
        return 'bg-emerald-600 text-white';
      case 'can-sketch':
        return 'bg-success-soft text-success';
      case 'explored':
        return 'bg-accent-soft text-accent-ink';
      default:
        return 'bg-muted text-ink-muted';
    }
  }
}
