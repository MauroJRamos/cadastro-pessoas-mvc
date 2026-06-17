import { Component, computed, DestroyRef, effect, inject, input, signal, untracked } from '@angular/core';
import { Router } from '@angular/router';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { PessoaService } from '../../../core/services/pessoa.service';
import { ApiError, PessoaRequest } from '../../../core/models/pessoa.model';
import { LoadingComponent } from '../../../shared/components/loading/loading.component';

type PessoaForm = {
  nome: FormControl<string>;
  email: FormControl<string>;
  cpf: FormControl<string>;
  dataNascimento: FormControl<string>;
  cidade: FormControl<string>;
};

@Component({
  selector: 'app-pessoa-form',
  standalone: true,
  imports: [ReactiveFormsModule, LoadingComponent],
  templateUrl: './pessoa-form.component.html',
  styleUrl: './pessoa-form.component.scss',
})
export class PessoaFormComponent {
  id = input<string>();

  private pessoaService = inject(PessoaService);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);

  modoEdicao = computed(() => !!this.id());
  titulo = computed(() => (this.modoEdicao() ? 'Editar Pessoa' : 'Nova Pessoa'));

  loading = signal(false);
  salvando = signal(false);
  erroGeral = signal<string | null>(null);

  form = new FormGroup<PessoaForm>({
    nome: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2)],
    }),
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    cpf: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/^\d{11}$/)],
    }),
    dataNascimento: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    cidade: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  constructor() {
    effect(() => {
      const id = this.id();
      if (id) untracked(() => this.carregarPessoa(Number(id)));
    });
  }

  get nome() { return this.form.controls.nome; }
  get email() { return this.form.controls.email; }
  get cpf() { return this.form.controls.cpf; }
  get dataNascimento() { return this.form.controls.dataNascimento; }
  get cidade() { return this.form.controls.cidade; }

  private carregarPessoa(id: number): void {
    this.loading.set(true);
    this.erroGeral.set(null);

    this.pessoaService.buscarPorId(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (pessoa) => {
          this.form.setValue({
            nome: pessoa.nome,
            email: pessoa.email,
            cpf: pessoa.cpf,
            dataNascimento: pessoa.dataNascimento,
            cidade: pessoa.cidade,
          });
          this.loading.set(false);
        },
        error: (err: ApiError) => {
          this.erroGeral.set(err.detail ?? 'Erro ao carregar pessoa');
          this.loading.set(false);
        },
      });
  }

  salvar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const dados: PessoaRequest = this.form.getRawValue();
    const id = this.id();

    this.salvando.set(true);
    this.erroGeral.set(null);

    const operacao$ = id
      ? this.pessoaService.atualizar(Number(id), dados)
      : this.pessoaService.criar(dados);

    operacao$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (pessoa) => {
        this.salvando.set(false);
        this.router.navigate(['/pessoas', id ?? pessoa.id]);
      },
      error: (err: ApiError) => {
        this.salvando.set(false);
        if (err.status === 400 && err.detail) {
          const campoMatch = err.detail.match(/^(\w+):\s*(.+)$/);
          if (campoMatch) {
            const campo = campoMatch[1] as keyof PessoaForm;
            if (this.form.controls[campo]) {
              this.form.controls[campo].setErrors({ backendError: campoMatch[2] });
              return;
            }
          }
        }
        this.erroGeral.set(err.detail ?? 'Erro ao salvar pessoa');
      },
    });
  }

  cancelar(): void {
    this.router.navigate(['/pessoas']);
  }
}
