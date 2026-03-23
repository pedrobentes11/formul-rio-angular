import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { LucideAngularModule, ClipboardList, UserPlus, CheckCircle } from 'lucide-angular';

@Component({
  selector: 'app-register',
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
          <p>Crie sua conta para começar</p>
        </div>

        @if (success()) {
          <div class="alert alert--success" role="alert">
            <lucide-icon [img]="CheckCircle" [size]="18" aria-hidden="true" />
            Conta criada! Verifique seu e-mail para confirmar o cadastro.
          </div>
        } @else {
          <form [formGroup]="form" (ngSubmit)="onSubmit()">
            @if (error()) {
              <div class="alert alert--error" role="alert">{{ error() }}</div>
            }

            <div class="field">
              <label for="name">Nome completo</label>
              <input
                id="name"
                type="text"
                formControlName="name"
                placeholder="Seu nome"
                autocomplete="name"
                [class.field__input--error]="name.invalid && name.touched"
              />
              @if (name.invalid && name.touched) {
                <span class="field__error">Nome obrigatório</span>
              }
            </div>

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
                placeholder="Mínimo 6 caracteres"
                autocomplete="new-password"
                [class.field__input--error]="password.invalid && password.touched"
              />
              @if (password.invalid && password.touched) {
                <span class="field__error">Senha deve ter no mínimo 6 caracteres</span>
              }
            </div>

            <button type="submit" class="btn btn--primary btn--full" [disabled]="loading()">
              <lucide-icon [img]="UserPlus" [size]="16" aria-hidden="true" />
              {{ loading() ? 'Criando conta...' : 'Criar conta' }}
            </button>
          </form>
        }

        <p class="auth-footer">
          Já tem conta? <a routerLink="/login">Fazer login</a>
        </p>
      </div>
    </div>
  `,
  styleUrl: './register.component.scss',
})
export class RegisterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);

  readonly ClipboardList = ClipboardList;
  readonly UserPlus = UserPlus;
  readonly CheckCircle = CheckCircle;

  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly success = signal(false);

  readonly form = this.fb.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  get name() { return this.form.controls.name; }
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
      const { name, email, password } = this.form.getRawValue();
      await this.auth.signUp(email!, password!, name!);
      this.success.set(true);
    } catch (err: unknown) {
      this.error.set(err instanceof Error ? err.message : 'Erro ao criar conta');
    } finally {
      this.loading.set(false);
    }
  }
}
