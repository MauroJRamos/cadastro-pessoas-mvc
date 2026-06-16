import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { PessoaService } from '../../../core/services/pessoa.service';
import { ApiError, PageResponse, Pessoa, PessoaFiltros } from '../../../core/models/pessoa.model';
import { CpfMaskPipe } from '../../../shared/pipes/cpf-mask.pipe';
import { LoadingComponent } from '../../../shared/components/loading/loading.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { PaginacaoComponent } from '../../../shared/components/paginacao/paginacao.component';

@Component({
  selector: 'app-pessoas-lista',
  standalone: true,
  imports: [CpfMaskPipe, LoadingComponent, EmptyStateComponent, PaginacaoComponent],
  templateUrl: './pessoas-lista.component.html',
  styleUrl: './pessoas-lista.component.scss',
})
export class PessoasListaComponent implements OnInit {
  private pessoaService = inject(PessoaService);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);

  private pageData = signal<PageResponse<Pessoa> | null>(null);

  pessoas = computed(() => this.pageData()?.conteudo ?? []);
  totalPaginas = computed(() => this.pageData()?.totalPaginas ?? 0);
  totalElementos = computed(() => this.pageData()?.totalElementos ?? 0);

  loading = signal(false);
  erro = signal<string | null>(null);
  paginaAtual = signal(0);
  filtroNome = signal('');
  filtroCidade = signal('');

  ngOnInit() {
    this.carregar();
  }

  protected carregar(): void {
    const nome = this.filtroNome().trim();
    const cidade = this.filtroCidade().trim();

    const filtros: PessoaFiltros = { pagina: this.paginaAtual(), tamanho: 10 };
    if (nome) filtros.nome = nome;
    if (cidade) filtros.cidade = cidade;

    this.loading.set(true);
    this.erro.set(null);

    this.pessoaService.listar(filtros)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (page) => {
          this.pageData.set(page);
          this.loading.set(false);
        },
        error: (err: ApiError) => {
          this.erro.set(err.detail ?? 'Erro ao carregar pessoas');
          this.loading.set(false);
        },
      });
  }

  onNomeChange(event: Event): void {
    this.filtroNome.set((event.target as HTMLInputElement).value);
    this.paginaAtual.set(0);
    this.carregar();
  }

  onCidadeChange(event: Event): void {
    this.filtroCidade.set((event.target as HTMLInputElement).value);
    this.paginaAtual.set(0);
    this.carregar();
  }

  irParaPagina(pagina: number): void {
    this.paginaAtual.set(pagina);
    this.carregar();
  }

  novaPessoa(): void {
    this.router.navigate(['/pessoas/nova']);
  }

  verDetalhe(id: number): void {
    this.router.navigate(['/pessoas', id]);
  }

  editar(event: Event, id: number): void {
    event.stopPropagation();
    this.router.navigate(['/pessoas', id, 'editar']);
  }

  excluir(event: Event, id: number): void {
    event.stopPropagation();
    if (!confirm('Deseja excluir esta pessoa?')) return;

    this.pessoaService.deletar(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.carregar(),
        error: (err: ApiError) => {
          this.erro.set(err.detail ?? 'Erro ao excluir pessoa');
        },
      });
  }
}
