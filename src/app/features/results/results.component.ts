import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  signal,
  OnInit,
  computed,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DatePipe as NgDatePipe } from '@angular/common';
import { FormService } from '../../core/services/form.service';
import type { Form } from '../../shared/models/form.model';
import type { FormResponse } from '../../shared/models/response.model';
import { LucideAngularModule, ArrowLeft, Download, Filter, X, Inbox } from 'lucide-angular';

@Component({
  selector: 'app-results',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, RouterLink, NgDatePipe, LucideAngularModule],
  template: `
    <div class="layout">
      <header class="header">
        <div class="header__inner">
          <a routerLink="/dashboard" class="btn btn--ghost">
            <lucide-icon [img]="ArrowLeft" [size]="15" aria-hidden="true" />
            Dashboard
          </a>
          <span class="header__title">Respostas: {{ form()?.title }}</span>
          <button class="btn btn--outline" (click)="exportCsv()" [disabled]="!responses().length">
            <lucide-icon [img]="Download" [size]="15" aria-hidden="true" />
            Exportar CSV
          </button>
        </div>
      </header>

      <main class="main">
        <!-- Filtros -->
        <div class="filters-card">
          <h3 class="filters-title">
            <lucide-icon [img]="Filter" [size]="15" aria-hidden="true" />
            Filtros
          </h3>
          <form [formGroup]="filterForm" (ngSubmit)="applyFilters()" class="filters-form">
            <div class="filter-group">
              <label for="dateFrom">De</label>
              <input id="dateFrom" type="date" formControlName="dateFrom" class="filter-input" />
            </div>
            <div class="filter-group">
              <label for="dateTo">Até</label>
              <input id="dateTo" type="date" formControlName="dateTo" class="filter-input" />
            </div>
            <div class="filter-group">
              <label for="fieldId">Campo</label>
              <select id="fieldId" formControlName="fieldId" class="filter-input">
                <option value="">Todos</option>
                @for (field of form()?.fields || []; track field.id) {
                  <option [value]="field.id">{{ field.label || '(sem título)' }}</option>
                }
              </select>
            </div>
            <div class="filter-group">
              <label for="value">Contém</label>
              <input id="value" type="text" formControlName="value" class="filter-input" placeholder="Buscar valor..." />
            </div>
            <div class="filter-actions">
              <button type="submit" class="btn btn--primary" [disabled]="loading()">
                <lucide-icon [img]="Filter" [size]="14" aria-hidden="true" />
                Filtrar
              </button>
              <button type="button" class="btn btn--ghost" (click)="clearFilters()">
                <lucide-icon [img]="X" [size]="14" aria-hidden="true" />
                Limpar
              </button>
            </div>
          </form>
        </div>

        <!-- Estatísticas -->
        <div class="stats-row">
          <div class="stat-card">
            <span class="stat-card__value">{{ totalResponses() }}</span>
            <span class="stat-card__label">Total de respostas</span>
          </div>
          <div class="stat-card">
            <span class="stat-card__value">{{ responses().length }}</span>
            <span class="stat-card__label">Exibindo</span>
          </div>
        </div>

        <!-- Tabela de respostas -->
        @if (loading()) {
          <p class="state-msg">Carregando...</p>
        } @else if (responses().length === 0) {
          <div class="state-msg--empty">
            <lucide-icon [img]="Inbox" [size]="40" aria-hidden="true" />
            <p>Nenhuma resposta encontrada.</p>
          </div>
        } @else {
          <div class="table-wrapper" role="region" aria-label="Tabela de respostas" tabindex="0">
            <table class="table">
              <thead>
                <tr>
                  <th scope="col">#</th>
                  <th scope="col">Data</th>
                  @for (field of form()?.fields || []; track field.id) {
                    <th scope="col">{{ field.label || '(sem título)' }}</th>
                  }
                </tr>
              </thead>
              <tbody>
                @for (resp of responses(); track resp.id; let i = $index) {
                  <tr>
                    <td>{{ i + 1 }}</td>
                    <td>{{ resp.submitted_at | date:'dd/MM/yyyy HH:mm' }}</td>
                    @for (field of form()?.fields || []; track field.id) {
                      <td>{{ formatAnswer(resp, field.id) }}</td>
                    }
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </main>
    </div>
  `,
  styleUrl: './results.component.scss',
})
export class ResultsComponent implements OnInit {
  readonly id = input.required<string>();

  private readonly fb = inject(FormBuilder);
  private readonly formService = inject(FormService);

  readonly ArrowLeft = ArrowLeft;
  readonly Download = Download;
  readonly Filter = Filter;
  readonly X = X;
  readonly Inbox = Inbox;

  readonly form = signal<Form | null>(null);
  readonly responses = signal<FormResponse[]>([]);
  readonly totalResponses = signal(0);
  readonly loading = signal(true);

  readonly filterForm = this.fb.group({
    dateFrom: [''],
    dateTo: [''],
    fieldId: [''],
    value: [''],
  });

  async ngOnInit(): Promise<void> {
    try {
      const [formData, responseData] = await Promise.all([
        this.formService.getFormById(this.id()),
        this.formService.getResponses(this.id()),
      ]);
      this.form.set(formData);
      this.responses.set(responseData);
      this.totalResponses.set(responseData.length);
    } finally {
      this.loading.set(false);
    }
  }

  async applyFilters(): Promise<void> {
    this.loading.set(true);
    const { dateFrom, dateTo, fieldId, value } = this.filterForm.getRawValue();
    try {
      const data = await this.formService.getResponsesFiltered(this.id(), {
        dateFrom: dateFrom || undefined,
        dateTo: dateTo ? dateTo + 'T23:59:59' : undefined,
        fieldId: fieldId || undefined,
        value: value || undefined,
      });
      this.responses.set(data);
    } finally {
      this.loading.set(false);
    }
  }

  async clearFilters(): Promise<void> {
    this.filterForm.reset();
    this.loading.set(true);
    try {
      const data = await this.formService.getResponses(this.id());
      this.responses.set(data);
    } finally {
      this.loading.set(false);
    }
  }

  formatAnswer(resp: FormResponse, fieldId: string): string {
    const val = resp.answers[fieldId];
    if (val === null || val === undefined) return '—';
    if (Array.isArray(val)) return val.join(', ');
    return String(val);
  }

  exportCsv(): void {
    const form = this.form();
    if (!form) return;
    const fields = form.fields;
    const headers = ['#', 'Data', ...fields.map((f) => f.label || f.id)];
    const rows = this.responses().map((r, i) => [
      i + 1,
      new Date(r.submitted_at).toLocaleString('pt-BR'),
      ...fields.map((f) => this.formatAnswer(r, f.id)),
    ]);

    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `respostas-${form.slug}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }
}
