import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { LucideAngularModule, ClipboardList, LogIn, Mail, Lock } from 'lucide-angular';

@Component({
  selector: 'app-login',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, RouterLink, LucideAngularModule],
  template: `
    <div class="auth-page">
      <div class="auth-card">
        <div class="auth-header">
          <div class="auth-logo">
            <lucide-icon [img]="ClipboardList" [size]="24" aria-hidden="true" />
            <span>Criador de Formulários</span>
          </div>
          <p>Faça login para gerenciar seus formulários</p>
        </div>

        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          @if (error()) {
            <div class="alert alert--error" role="alert">{{ error() }}</div>
          }

          <div class="field">
            <label for="email">E-mail</label>
            <input
              id="email"
              type="email"
              formControlName="email"
              placeholder="seu@email.com"
              autocomplete="email"
              [class.field__input--error]="email.invalid && email.touched"
            />
            @if (email.invalid && email.touched) {
              <span class="field__error">E-mail inválido</span>
            }
          </div>

          <div class="field">
            <label for="password">Senha</label>
            <input
              id="password"
              type="password"
              formControlName="password"
              placeholder="••••••••"
              autocomplete="current-password"
              [class.field__input--error]="password.invalid && password.touched"
            />
            @if (password.invalid && password.touched) {
              <span class="field__error">Senha obrigatória</span>
            }
          </div>

          <button type="submit" class="btn btn--primary btn--full" [disabled]="loading()">
            <lucide-icon [img]="LogIn" [size]="16" aria-hidden="true" />
            {{ loading() ? 'Entrando...' : 'Entrar' }}
          </button>
        </form>

        <p class="auth-footer">
          Não tem conta? <a routerLink="/cadastro">Cadastre-se</a>
        </p>
      </div>
    </div>
  `,
  styleUrl: './login.component.scss',
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);

  readonly ClipboardList = ClipboardList;
  readonly LogIn = LogIn;
  readonly Mail = Mail;
  readonly Lock = Lock;

  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  readonly form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  get email() { return this.form.controls.email; }
  get password() { return this.form.controls.password; }

  async onSubmit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.error.set(null);
    try {
      const { email, password } = this.form.getRawValue();
      await this.auth.signIn(email!, password!);
    } catch (err: unknown) {
      this.error.set(err instanceof Error ? err.message : 'Erro ao fazer login');
    } finally {
      this.loading.set(false);
    }
  }
}
