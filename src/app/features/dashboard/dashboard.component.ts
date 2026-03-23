import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
  OnInit,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { FormService } from '../../core/services/form.service';
import type { Form } from '../../shared/models/form.model';

@Component({
  selector: 'app-dashboard',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, DatePipe],
  template: `
    <div class="layout">
      <header class="header">
        <div class="header__inner">
          <span class="header__logo">📋 FormBuilder</span>
          <div class="header__actions">
            <span class="header__user">{{ userName() }}</span>
            <button class="btn btn--ghost" (click)="signOut()">Sair</button>
          </div>
        </div>
      </header>

      <main class="main">
        <div class="page-header">
          <h2>Meus Formulários</h2>
          <a routerLink="/formulario/novo" class="btn btn--primary">+ Novo formulário</a>
        </div>

        @if (loading()) {
          <div class="state-message">Carregando...</div>
        } @else if (forms().length === 0) {
          <div class="empty-state">
            <p>🗒️ Você ainda não criou nenhum formulário.</p>
            <a routerLink="/formulario/novo" class="btn btn--primary">Criar primeiro formulário</a>
          </div>
        } @else {
          <div class="grid">
            @for (form of forms(); track form.id) {
              <div class="card">
                <div class="card__body">
                  <div class="card__status" [class.card__status--inactive]="!form.is_active">
                    {{ form.is_active ? 'Ativo' : 'Inativo' }}
                  </div>
                  <h3 class="card__title">{{ form.title }}</h3>
                  <p class="card__desc">{{ form.description || 'Sem descrição' }}</p>
                  <p class="card__meta">
                    {{ form.fields.length }} campo(s) · Criado em {{ form.created_at | date:'dd/MM/yyyy' }}
                  </p>
                </div>
                <div class="card__footer">
                  <a [routerLink]="['/formulario', form.id, 'editar']" class="btn btn--outline">Editar</a>
                  <a [routerLink]="['/formulario', form.id, 'respostas']" class="btn btn--outline">Respostas</a>
                  <button
                    class="btn btn--link"
                    (click)="copyLink(form.slug)"
                    [attr.aria-label]="'Copiar link do formulário ' + form.title"
                  >
                    🔗 Copiar link
                  </button>
                  <button
                    class="btn btn--danger-ghost"
                    (click)="deleteForm(form)"
                    [attr.aria-label]="'Excluir formulário ' + form.title"
                  >
                    Excluir
                  </button>
                </div>
              </div>
            }
          </div>
        }

        @if (toast()) {
          <div class="toast" role="status" aria-live="polite">{{ toast() }}</div>
        }
      </main>
    </div>
  `,
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly formService = inject(FormService);

  readonly forms = signal<Form[]>([]);
  readonly loading = signal(true);
  readonly toast = signal<string | null>(null);
  readonly userName = signal('');

  ngOnInit(): void {
    const user = this.auth.user();
    this.userName.set(user?.user_metadata?.['name'] ?? user?.email ?? '');
    this.loadForms();
  }

  private async loadForms(): Promise<void> {
    const user = this.auth.user();
    if (!user) return;
    try {
      const data = await this.formService.getMyForms(user.id);
      this.forms.set(data);
    } finally {
      this.loading.set(false);
    }
  }

  async deleteForm(form: Form): Promise<void> {
    if (!confirm(`Excluir "${form.title}"? Esta ação não pode ser desfeita.`)) return;
    await this.formService.deleteForm(form.id);
    this.forms.update((list) => list.filter((f) => f.id !== form.id));
    this.showToast('Formulário excluído');
  }

  copyLink(slug: string): void {
    const url = `${window.location.origin}/r/${slug}`;
    navigator.clipboard.writeText(url);
    this.showToast('Link copiado!');
  }

  signOut(): void {
    this.auth.signOut();
  }

  private showToast(msg: string): void {
    this.toast.set(msg);
    setTimeout(() => this.toast.set(null), 3000);
  }
}
