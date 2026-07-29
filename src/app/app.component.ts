import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './core/services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <header class="app-header">
      <nav>
        @if (authService.isAuthenticated()) {
          <a routerLink="/pessoas" routerLinkActive="active">Pessoas</a>
          <a routerLink="/pessoas/nova" routerLinkActive="active">Nova Pessoa</a>
        }
      </nav>
      @if (authService.isAuthenticated()) {
        <button class="btn-sair" (click)="sair()">Sair</button>
      }
    </header>
    <main class="app-main">
      <router-outlet />
    </main>
  `,
  styles: [`
    .app-header {
      background: #1976d2;
      padding: 0 1.5rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      nav {
        display: flex;
        gap: 1.5rem;
        height: 56px;
        align-items: center;
        a {
          color: #fff;
          text-decoration: none;
          font-weight: 500;
          &.active { border-bottom: 2px solid #fff; }
        }
      }
      .btn-sair {
        background: transparent;
        border: 1px solid rgba(255, 255, 255, 0.6);
        color: #fff;
        padding: 0.375rem 0.875rem;
        border-radius: 4px;
        cursor: pointer;
        font-size: 0.85rem;

        &:hover { background: rgba(255, 255, 255, 0.1); }
      }
    }
    .app-main { padding: 2rem 1.5rem; }
  `],
})
export class AppComponent {
  authService = inject(AuthService);

  sair(): void {
    this.authService.logout();
  }
}
