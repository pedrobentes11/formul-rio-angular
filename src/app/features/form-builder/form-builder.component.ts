import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  signal,
  OnInit,
  computed,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CdkDragDrop, DragDropModule, moveItemInArray } from '@angular/cdk/drag-drop';
import { AuthService } from '../../core/services/auth.service';
import { FormService } from '../../core/services/form.service';
import type { FormField, FieldType } from '../../shared/models/form.model';
import { FieldEditorComponent } from './field-editor/field-editor.component';
import {
  LucideAngularModule,
  LucideIconData,
  ArrowLeft,
  Eye,
  EyeOff,
  Save,
  Type,
  AlignLeft,
  CircleDot,
  CheckSquare,
  ChevronDown,
  SlidersHorizontal,
  Calendar,
  Clock,
  GripVertical,
  PanelLeft,
} from 'lucide-angular';

function generateId(): string {
  return Math.random().toString(36).slice(2, 10);
}

function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .concat('-' + generateId());
}

@Component({
  selector: 'app-form-builder',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, RouterLink, DragDropModule, FieldEditorComponent, LucideAngularModule],
  template: `
    <div class="layout">
      <header class="header">
        <div class="header__inner">
          <a routerLink="/dashboard" class="btn btn--ghost">
            <lucide-icon [img]="ArrowLeft" [size]="15" aria-hidden="true" />
            Dashboard
          </a>
          <span class="header__title">{{ isEditing() ? 'Editar formulário' : 'Novo formulário' }}</span>
          <div class="header__actions">
            <button class="btn btn--outline" (click)="preview.set(!preview())">
              <lucide-icon [img]="preview() ? EyeOff : Eye" [size]="15" aria-hidden="true" />
              {{ preview() ? 'Editar' : 'Pré-visualizar' }}
            </button>
            <button class="btn btn--primary" [disabled]="saving()" (click)="save()">
              <lucide-icon [img]="Save" [size]="15" aria-hidden="true" />
              {{ saving() ? 'Salvando...' : 'Salvar' }}
            </button>
          </div>
        </div>
      </header>

      @if (error()) {
        <div class="alert alert--error" role="alert">{{ error() }}</div>
      }

      <div class="builder">
        <!-- Painel Esquerdo: Configurações do form -->
        <aside class="sidebar">
          <h3 class="sidebar__title">
            <lucide-icon [img]="PanelLeft" [size]="15" aria-hidden="true" />
            Configurações
          </h3>

          <form [formGroup]="metaForm">
            <div class="field">
              <label for="title">Título *</label>
              <input id="title" type="text" formControlName="title" placeholder="Título do formulário" />
            </div>

            <div class="field">
              <label for="desc">Descrição</label>
              <textarea id="desc" formControlName="description" placeholder="Descrição opcional" rows="3"></textarea>
            </div>

            <div class="field field--row">
              <label>
                <input type="checkbox" formControlName="is_active" />
                Formulário ativo
              </label>
            </div>

            <div class="field">
              <label for="limit">Limite de respostas</label>
              <input id="limit" type="number" formControlName="response_limit" placeholder="Sem limite" min="1" />
            </div>

            <div class="field">
              <label for="expires">Expiração</label>
              <input id="expires" type="datetime-local" formControlName="expires_at" />
            </div>
          </form>

          <hr class="divider" />

          <h3 class="sidebar__title">Adicionar campo</h3>
          <div class="field-types">
            @for (type of fieldTypes; track type.value) {
              <button class="field-type-btn" (click)="addField(type.value)">
                <lucide-icon [img]="type.icon" [size]="15" aria-hidden="true" />
                {{ type.label }}
              </button>
            }
          </div>
        </aside>

        <!-- Área central: campos do formulário -->
        <section class="canvas" aria-label="Área de edição do formulário">
          @if (fields().length === 0) {
            <div class="canvas__empty">
              <lucide-icon [img]="PanelLeft" [size]="32" aria-hidden="true" />
              <p>Adicione campos usando o painel lateral</p>
            </div>
          }

          <div
            cdkDropList
            (cdkDropListDropped)="onDrop($event)"
            class="drop-list"
          >
            @for (field of fields(); track field.id) {
              <div cdkDrag class="drag-item">
                <span class="drag-handle" cdkDragHandle aria-hidden="true">
                  <lucide-icon [img]="GripVertical" [size]="16" />
                </span>
                <app-field-editor
                  [field]="field"
                  [preview]="preview()"
                  (fieldChange)="updateField(field.id, $event)"
                  (remove)="removeField(field.id)"
                />
              </div>
            }
          </div>
        </section>
      </div>
    </div>
  `,
  styleUrl: './form-builder.component.scss',
})
export class FormBuilderComponent implements OnInit {
  readonly id = input<string | null>(null);

  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly formService = inject(FormService);
  private readonly router = inject(Router);

  readonly ArrowLeft = ArrowLeft;
  readonly Eye = Eye;
  readonly EyeOff = EyeOff;
  readonly Save = Save;
  readonly GripVertical = GripVertical;
  readonly PanelLeft = PanelLeft;

  readonly fields = signal<FormField[]>([]);
  readonly saving = signal(false);
  readonly error = signal<string | null>(null);
  readonly preview = signal(false);
  readonly isEditing = computed(() => !!this.id());

  readonly metaForm = this.fb.group({
    title: ['', Validators.required],
    description: [''],
    is_active: [true],
    response_limit: [null as number | null],
    expires_at: [null as string | null],
  });

  readonly fieldTypes: { value: FieldType; label: string; icon: LucideIconData }[] = [
    { value: 'short_text', label: 'Texto curto', icon: Type },
    { value: 'long_text', label: 'Parágrafo', icon: AlignLeft },
    { value: 'multiple_choice', label: 'Múltipla escolha', icon: CircleDot },
    { value: 'checkbox', label: 'Caixas de seleção', icon: CheckSquare },
    { value: 'dropdown', label: 'Lista suspensa', icon: ChevronDown },
    { value: 'linear_scale', label: 'Escala linear', icon: SlidersHorizontal },
    { value: 'date', label: 'Data', icon: Calendar },
    { value: 'time', label: 'Hora', icon: Clock },
  ];

  async ngOnInit(): Promise<void> {
    const formId = this.id();
    if (formId) {
      try {
        const form = await this.formService.getFormById(formId);
        this.metaForm.patchValue({
          title: form.title,
          description: form.description ?? '',
          is_active: form.is_active,
          response_limit: form.response_limit,
          expires_at: form.expires_at,
        });
        this.fields.set(form.fields);
      } catch {
        this.error.set('Não foi possível carregar o formulário');
      }
    }
  }

  addField(type: FieldType): void {
    const newField: FormField = {
      id: generateId(),
      type,
      label: '',
      required: false,
      order: this.fields().length,
      options: ['multiple_choice', 'checkbox', 'dropdown'].includes(type) ? ['Opção 1'] : undefined,
      scaleMin: type === 'linear_scale' ? 1 : undefined,
      scaleMax: type === 'linear_scale' ? 5 : undefined,
    };
    this.fields.update((f) => [...f, newField]);
  }

  updateField(id: string, updated: FormField): void {
    this.fields.update((list) => list.map((f) => (f.id === id ? updated : f)));
  }

  removeField(id: string): void {
    this.fields.update((list) => list.filter((f) => f.id !== id));
  }

  onDrop(event: CdkDragDrop<FormField[]>): void {
    const list = [...this.fields()];
    moveItemInArray(list, event.previousIndex, event.currentIndex);
    list.forEach((f, i) => (f.order = i));
    this.fields.set(list);
  }

  async save(): Promise<void> {
    if (this.metaForm.invalid) {
      this.metaForm.markAllAsTouched();
      this.error.set('Preencha o título do formulário');
      return;
    }
    this.saving.set(true);
    this.error.set(null);
    const { title, description, is_active, response_limit, expires_at } = this.metaForm.getRawValue();

    try {
      const formId = this.id();
      if (formId) {
        await this.formService.updateForm(formId, {
          title: title!,
          description: description ?? null,
          is_active: is_active ?? true,
          response_limit: response_limit ?? null,
          expires_at: expires_at ?? null,
          fields: this.fields(),
        });
      } else {
        await this.formService.createForm({
          title: title!,
          description: description ?? null,
          slug: generateSlug(title!),
          is_active: is_active ?? true,
          response_limit: response_limit ?? null,
          expires_at: expires_at ?? null,
          fields: this.fields(),
        });
      }
      await this.router.navigate(['/dashboard']);
    } catch (err: unknown) {
      console.error('Erro ao salvar formulário:', err);
      if (err instanceof Error) {
        this.error.set(err.message);
      } else if (typeof err === 'object' && err !== null && 'message' in err) {
        this.error.set((err as { message: string }).message);
      } else {
        this.error.set('Erro desconhecido ao salvar. Verifique o console.');
      }
    } finally {
      this.saving.set(false);
    }
  }
}
