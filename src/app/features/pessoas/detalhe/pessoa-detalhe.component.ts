import { Component, DestroyRef, effect, inject, input, signal, untracked } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { PessoaService } from '../../../core/services/pessoa.service';
import { ApiError, Pessoa } from '../../../core/models/pessoa.model';
import { CpfMaskPipe } from '../../../shared/pipes/cpf-mask.pipe';
import { LoadingComponent } from '../../../shared/components/loading/loading.component';

@Component({
  selector: 'app-pessoa-detalhe',
  standalone: true,
  imports: [DatePipe, CpfMaskPipe, LoadingComponent],
  templateUrl: './pessoa-detalhe.component.html',
  styleUrl: './pessoa-detalhe.component.scss',
})
export class PessoaDetalheComponent {
  id = input.required<string>();

  private pessoaService = inject(PessoaService);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);

  pessoa = signal<Pessoa | null>(null);
  loading = signal(true);
  erro = signal<string | null>(null);
  excluindo = signal(false);

  constructor() {
    effect(() => {
      const id = Number(this.id());
      untracked(() => this.carregar(id));
    });
  }

  private carregar(id: number): void {
    this.loading.set(true);
    this.erro.set(null);
    this.pessoa.set(null);

    this.pessoaService.buscarPorId(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (p) => {
          this.pessoa.set(p);
          this.loading.set(false);
        },
        error: (err: ApiError) => {
          this.erro.set(err.detail ?? 'Erro ao carregar pessoa');
          this.loading.set(false);
        },
      });
  }

  editar(): void {
    this.router.navigate(['/pessoas', this.id(), 'editar']);
  }

  voltar(): void {
    this.router.navigate(['/pessoas']);
  }

  excluir(): void {
    if (!confirm('Deseja excluir esta pessoa? Esta ação não pode ser desfeita.')) return;

    this.excluindo.set(true);

    this.pessoaService.deletar(Number(this.id()))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.router.navigate(['/pessoas']),
        error: (err: ApiError) => {
          this.erro.set(err.detail ?? 'Erro ao excluir pessoa');
          this.excluindo.set(false);
        },
      });
  }
}
