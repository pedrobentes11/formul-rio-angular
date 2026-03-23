import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideAngularModule, SearchX, LayoutDashboard } from 'lucide-angular';

@Component({
  selector: 'app-not-found',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, LucideAngularModule],
  template: `
    <div class="not-found">
      <lucide-icon [img]="SearchX" [size]="64" aria-hidden="true" class="not-found__icon" />
      <h1>404</h1>
      <p>Página não encontrada</p>
      <a routerLink="/dashboard" class="btn">
        <lucide-icon [img]="LayoutDashboard" [size]="16" aria-hidden="true" />
        Ir para o Dashboard
      </a>
    </div>
  `,
  styles: [`
    .not-found {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 0.75rem;
      background: #f8fafc;
      color: #1a1a2e;
    }
    .not-found__icon { color: #667eea; }
    h1 { font-size: 4rem; margin: 0; font-weight: 800; color: #667eea; }
    p { color: #6b7280; font-size: 1.1rem; margin: 0; }
    .btn {
      margin-top: 1rem;
      padding: 0.65rem 1.5rem;
      background: linear-gradient(135deg, #667eea, #764ba2);
      color: #fff;
      border-radius: 0.5rem;
      font-weight: 600;
      text-decoration: none;
      font-size: 0.95rem;
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
    }
  `],
})
export class NotFoundComponent {
  readonly SearchX = SearchX;
  readonly LayoutDashboard = LayoutDashboard;
}
