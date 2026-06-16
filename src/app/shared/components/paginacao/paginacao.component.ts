import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-paginacao',
  standalone: true,
  template: `
    <div class="paginacao">
      <button (click)="anterior.emit()" [disabled]="paginaAtual() === 0">Anterior</button>
      <span>Página {{ paginaAtual() + 1 }} de {{ totalPaginas() }}</span>
      <button (click)="proximo.emit()" [disabled]="paginaAtual() >= totalPaginas() - 1">Próximo</button>
    </div>
  `,
  styles: [`
    .paginacao {
      display: flex;
      align-items: center;
      gap: 1rem;
    }
    button {
      padding: 0.375rem 0.875rem;
      border: 1px solid #1976d2;
      border-radius: 4px;
      background: white;
      color: #1976d2;
      cursor: pointer;
      font-size: 0.875rem;
      &:disabled { opacity: 0.4; cursor: not-allowed; }
      &:not(:disabled):hover { background: #e3f2fd; }
    }
    span { font-size: 0.875rem; color: #555; min-width: 120px; text-align: center; }
  `],
})
export class PaginacaoComponent {
  paginaAtual = input.required<number>();
  totalPaginas = input.required<number>();
  anterior = output<void>();
  proximo = output<void>();
}
