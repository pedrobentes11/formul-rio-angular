import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import type { FormField } from '../../../shared/models/form.model';

@Component({
  selector: 'app-field-editor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule],
  template: `
    @if (preview()) {
      <!-- Modo pré-visualização -->
      <div class="field-preview">
        <label class="preview__label">
          {{ field().label || '(sem título)' }}
          @if (field().required) { <span class="required" aria-hidden="true">*</span> }
        </label>

        @switch (field().type) {
          @case ('short_text') {
            <input type="text" class="preview__input" [placeholder]="field().placeholder || ''" disabled />
          }
          @case ('long_text') {
            <textarea class="preview__input" rows="3" [placeholder]="field().placeholder || ''" disabled></textarea>
          }
          @case ('multiple_choice') {
            @for (opt of field().options || []; track opt) {
              <label class="preview__option">
                <input type="radio" disabled /> {{ opt }}
              </label>
            }
          }
          @case ('checkbox') {
            @for (opt of field().options || []; track opt) {
              <label class="preview__option">
                <input type="checkbox" disabled /> {{ opt }}
              </label>
            }
          }
          @case ('dropdown') {
            <select class="preview__input" disabled>
              @for (opt of field().options || []; track opt) {
                <option>{{ opt }}</option>
              }
            </select>
          }
          @case ('linear_scale') {
            <div class="preview__scale">
              <span>{{ field().scaleMinLabel || field().scaleMin }}</span>
              @for (n of scaleNumbers(); track n) {
                <label class="preview__scale-item">
                  <input type="radio" disabled />
                  <span>{{ n }}</span>
                </label>
              }
              <span>{{ field().scaleMaxLabel || field().scaleMax }}</span>
            </div>
          }
          @case ('date') {
            <input type="date" class="preview__input" disabled />
          }
          @case ('time') {
            <input type="time" class="preview__input" disabled />
          }
        }
      </div>
    } @else {
      <!-- Modo edição -->
      <div class="field-editor">
        <div class="field-editor__row">
          <input
            class="field-editor__label-input"
            type="text"
            [value]="field().label"
            placeholder="Pergunta"
            (input)="patch({ label: $any($event.target).value })"
          />
          <label class="toggle" [attr.aria-label]="'Campo obrigatório: ' + field().label">
            <input
              type="checkbox"
              [checked]="field().required"
              (change)="patch({ required: $any($event.target).checked })"
            />
            <span>Obrigatório</span>
          </label>
          <button class="remove-btn" (click)="remove.emit()" aria-label="Remover campo">✕</button>
        </div>

        @if (['short_text', 'long_text'].includes(field().type)) {
          <input
            class="field-editor__sub-input"
            type="text"
            [value]="field().placeholder || ''"
            placeholder="Placeholder (opcional)"
            (input)="patch({ placeholder: $any($event.target).value })"
          />
        }

        @if (['multiple_choice', 'checkbox', 'dropdown'].includes(field().type)) {
          <div class="options-list">
            @for (opt of field().options || []; track $index; let i = $index) {
              <div class="option-row">
                <input
                  type="text"
                  [value]="opt"
                  [placeholder]="'Opção ' + (i + 1)"
                  (input)="updateOption(i, $any($event.target).value)"
                />
                <button (click)="removeOption(i)" aria-label="Remover opção">✕</button>
              </div>
            }
            <button class="add-option-btn" (click)="addOption()">+ Adicionar opção</button>
          </div>
        }

        @if (field().type === 'linear_scale') {
          <div class="scale-config">
            <div class="scale-row">
              <label>Mín</label>
              <input type="number" [value]="field().scaleMin" min="0" max="10"
                (input)="patch({ scaleMin: +$any($event.target).value })" />
              <input type="text" [value]="field().scaleMinLabel || ''"
                placeholder="Rótulo mínimo"
                (input)="patch({ scaleMinLabel: $any($event.target).value })" />
            </div>
            <div class="scale-row">
              <label>Máx</label>
              <input type="number" [value]="field().scaleMax" min="1" max="10"
                (input)="patch({ scaleMax: +$any($event.target).value })" />
              <input type="text" [value]="field().scaleMaxLabel || ''"
                placeholder="Rótulo máximo"
                (input)="patch({ scaleMaxLabel: $any($event.target).value })" />
            </div>
          </div>
        }
      </div>
    }
  `,
  styleUrl: './field-editor.component.scss',
})
export class FieldEditorComponent {
  readonly field = input.required<FormField>();
  readonly preview = input(false);
  readonly fieldChange = output<FormField>();
  readonly remove = output<void>();

  readonly scaleNumbers = signal<number[]>([]);

  ngOnInit(): void {
    this.computeScale();
  }

  private computeScale(): void {
    const f = this.field();
    const min = f.scaleMin ?? 1;
    const max = f.scaleMax ?? 5;
    const nums: number[] = [];
    for (let i = min; i <= max; i++) nums.push(i);
    this.scaleNumbers.set(nums);
  }

  patch(partial: Partial<FormField>): void {
    const updated = { ...this.field(), ...partial };
    if ('scaleMin' in partial || 'scaleMax' in partial) {
      const min = updated.scaleMin ?? 1;
      const max = updated.scaleMax ?? 5;
      const nums: number[] = [];
      for (let i = min; i <= max; i++) nums.push(i);
      this.scaleNumbers.set(nums);
    }
    this.fieldChange.emit(updated);
  }

  addOption(): void {
    const opts = [...(this.field().options ?? []), `Opção ${(this.field().options?.length ?? 0) + 1}`];
    this.patch({ options: opts });
  }

  removeOption(i: number): void {
    const opts = (this.field().options ?? []).filter((_, idx) => idx !== i);
    this.patch({ options: opts });
  }

  updateOption(i: number, value: string): void {
    const opts = [...(this.field().options ?? [])];
    opts[i] = value;
    this.patch({ options: opts });
  }
}
