import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  signal,
  OnInit,
  computed,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators, AbstractControl } from '@angular/forms';
import { FormService } from '../../core/services/form.service';
import type { Form, FormField } from '../../shared/models/form.model';
import { LucideAngularModule, AlertCircle, CheckCircle2, Send } from 'lucide-angular';

@Component({
  selector: 'app-form-respond',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, LucideAngularModule],
  template: `
    <div class="respond-page">
      @if (loading()) {
        <div class="state">Carregando formulário...</div>
      } @else if (error()) {
        <div class="state state--error">
          <lucide-icon [img]="AlertCircle" [size]="40" aria-hidden="true" />
          <h2>Formulário indisponível</h2>
          <p>{{ error() }}</p>
        </div>
      } @else if (submitted()) {
        <div class="state state--success">
          <lucide-icon [img]="CheckCircle2" [size]="48" aria-hidden="true" class="success-icon" />
          <h2>Resposta enviada!</h2>
          <p>Obrigado por preencher este formulário.</p>
        </div>
      } @else if (form()) {
        <div class="respond-card">
          <!-- Cabeçalho do formulário -->
          <div class="form-header">
            <h1>{{ form()!.title }}</h1>
            @if (form()!.description) {
              <p class="form-description">{{ form()!.description }}</p>
            }
          </div>

          <form [formGroup]="responseForm" (ngSubmit)="onSubmit()">
            @for (field of form()!.fields; track field.id) {
              <div class="field-block">
                <label [for]="field.id" class="field-label">
                  {{ field.label || '(sem título)' }}
                  @if (field.required) {
                    <span class="required" aria-hidden="true"> *</span>
                  }
                </label>

                @switch (field.type) {
                  @case ('short_text') {
                    <input
                      [id]="field.id"
                      type="text"
                      class="field-input"
                      [formControlName]="field.id"
                      [placeholder]="field.placeholder || ''"
                      [class.field-input--error]="isInvalid(field.id)"
                    />
                  }
                  @case ('long_text') {
                    <textarea
                      [id]="field.id"
                      class="field-input"
                      [formControlName]="field.id"
                      [placeholder]="field.placeholder || ''"
                      [class.field-input--error]="isInvalid(field.id)"
                      rows="4"
                    ></textarea>
                  }
                  @case ('multiple_choice') {
                    <div role="radiogroup" [attr.aria-labelledby]="field.id">
                      @for (opt of field.options || []; track opt) {
                        <label class="option-label">
                          <input
                            type="radio"
                            [formControlName]="field.id"
                            [value]="opt"
                          />
                          {{ opt }}
                        </label>
                      }
                    </div>
                  }
                  @case ('checkbox') {
                    <div role="group" [attr.aria-labelledby]="field.id">
                      @for (opt of field.options || []; track opt; let i = $index) {
                        <label class="option-label">
                          <input
                            type="checkbox"
                            [checked]="isChecked(field.id, opt)"
                            (change)="onCheckboxChange(field.id, opt, $any($event.target).checked)"
                          />
                          {{ opt }}
                        </label>
                      }
                    </div>
                  }
                  @case ('dropdown') {
                    <select
                      [id]="field.id"
                      class="field-input"
                      [formControlName]="field.id"
                    >
                      <option value="">Selecione...</option>
                      @for (opt of field.options || []; track opt) {
                        <option [value]="opt">{{ opt }}</option>
                      }
                    </select>
                  }
                  @case ('linear_scale') {
                    <div class="scale-row">
                      <span class="scale-label">{{ field.scaleMinLabel || field.scaleMin }}</span>
                      @for (n of getScaleNumbers(field); track n) {
                        <label class="scale-item">
                          <input type="radio" [formControlName]="field.id" [value]="n" />
                          <span>{{ n }}</span>
                        </label>
                      }
                      <span class="scale-label">{{ field.scaleMaxLabel || field.scaleMax }}</span>
                    </div>
                  }
                  @case ('date') {
                    <input
                      [id]="field.id"
                      type="date"
                      class="field-input"
                      [formControlName]="field.id"
                      [class.field-input--error]="isInvalid(field.id)"
                    />
                  }
                  @case ('time') {
                    <input
                      [id]="field.id"
                      type="time"
                      class="field-input"
                      [formControlName]="field.id"
                      [class.field-input--error]="isInvalid(field.id)"
                    />
                  }
                }

                @if (isInvalid(field.id)) {
                  <span class="field-error" role="alert">Este campo é obrigatório</span>
                }
              </div>
            }

            @if (submitError()) {
              <div class="alert alert--error" role="alert">{{ submitError() }}</div>
            }

            <button type="submit" class="btn btn--primary" [disabled]="submitting()">
              <lucide-icon [img]="Send" [size]="15" aria-hidden="true" />
              {{ submitting() ? 'Enviando...' : 'Enviar respostas' }}
            </button>
          </form>
        </div>
      }
    </div>
  `,
  styleUrl: './form-respond.component.scss',
})
export class FormRespondComponent implements OnInit {
  readonly slug = input.required<string>();

  private readonly fb = inject(FormBuilder);
  private readonly formService = inject(FormService);

  readonly AlertCircle = AlertCircle;
  readonly CheckCircle2 = CheckCircle2;
  readonly Send = Send;

  readonly form = signal<Form | null>(null);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly submitted = signal(false);
  readonly submitting = signal(false);
  readonly submitError = signal<string | null>(null);

  readonly responseForm = this.fb.group({});
  private checkboxValues: Record<string, string[]> = {};

  async ngOnInit(): Promise<void> {
    try {
      const data = await this.formService.getFormBySlug(this.slug());
      this.form.set(data);
      this.buildForm(data);
    } catch {
      this.error.set('Este formulário não existe ou não está mais disponível.');
    } finally {
      this.loading.set(false);
    }
  }

  private buildForm(form: Form): void {
    for (const field of form.fields) {
      const validators = field.required ? [Validators.required] : [];
      if (field.type === 'checkbox') {
        this.checkboxValues[field.id] = [];
        this.responseForm.addControl(field.id, this.fb.control(null));
      } else {
        this.responseForm.addControl(field.id, this.fb.control(null, validators));
      }
    }
  }

  isInvalid(fieldId: string): boolean {
    const ctrl = this.responseForm.get(fieldId);
    return !!(ctrl?.invalid && ctrl?.touched);
  }

  isChecked(fieldId: string, option: string): boolean {
    return this.checkboxValues[fieldId]?.includes(option) ?? false;
  }

  onCheckboxChange(fieldId: string, option: string, checked: boolean): void {
    const current = this.checkboxValues[fieldId] ?? [];
    if (checked) {
      this.checkboxValues[fieldId] = [...current, option];
    } else {
      this.checkboxValues[fieldId] = current.filter((v) => v !== option);
    }
  }

  getScaleNumbers(field: FormField): number[] {
    const min = field.scaleMin ?? 1;
    const max = field.scaleMax ?? 5;
    const result: number[] = [];
    for (let i = min; i <= max; i++) result.push(i);
    return result;
  }

  async onSubmit(): Promise<void> {
    if (this.responseForm.invalid) {
      this.responseForm.markAllAsTouched();
      return;
    }
    this.submitting.set(true);
    this.submitError.set(null);

    const rawAnswers = this.responseForm.getRawValue() as Record<string, unknown>;
    const answers: Record<string, unknown> = { ...rawAnswers };

    // Substituir campos checkbox pelos valores gerenciados manualmente
    const formData = this.form()!;
    for (const field of formData.fields) {
      if (field.type === 'checkbox') {
        answers[field.id] = this.checkboxValues[field.id] ?? [];
      }
    }

    try {
      await this.formService.submitResponse({
        form_id: formData.id,
        respondent_identifier: null,
        answers: answers as Record<string, string | string[] | number | null>,
      });
      this.submitted.set(true);
    } catch (err: unknown) {
      this.submitError.set(err instanceof Error ? err.message : 'Erro ao enviar. Tente novamente.');
    } finally {
      this.submitting.set(false);
    }
  }
}
