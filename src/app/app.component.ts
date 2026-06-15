import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <header class="app-header">
      <nav>
        <a routerLink="/pessoas" routerLinkActive="active">Pessoas</a>
        <a routerLink="/pessoas/nova" routerLinkActive="active">Nova Pessoa</a>
      </nav>
    </header>
    <main class="app-main">
      <router-outlet />
    </main>
  `,
  styles: [`
    .app-header {
      background: #1976d2;
      padding: 0 1.5rem;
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
    }
    .app-main { padding: 2rem 1.5rem; }
  `],
})
export class AppComponent {}
