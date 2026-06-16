import { Component, input } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  template: `
    <div class="empty-state">
      <p>{{ mensagem() }}</p>
    </div>
  `,
  styles: [`
    .empty-state {
      text-align: center;
      padding: 3rem;
      color: #888;
      p { font-size: 1rem; }
    }
  `],
})
export class EmptyStateComponent {
  mensagem = input('Nenhum resultado encontrado');
}
