import { Component, DestroyRef, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AuthService } from '../../../core/services/auth.service';
import { ApiError } from '../../../core/models/pessoa.model';

type LoginForm = {
  email: FormControl<string>;
  senha: FormControl<string>;
};

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent {
  returnUrl = input<string>();

  private authService = inject(AuthService);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);

  autenticando = signal(false);
  erroGeral = signal<string | null>(null);

  form = new FormGroup<LoginForm>({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    senha: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  get email() { return this.form.controls.email; }
  get senha() { return this.form.controls.senha; }

  entrar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.autenticando.set(true);
    this.erroGeral.set(null);

    this.authService.login(this.form.getRawValue())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.autenticando.set(false);
          this.router.navigateByUrl(this.returnUrl() ?? '/pessoas');
        },
        error: (err: ApiError) => {
          this.autenticando.set(false);
          this.erroGeral.set(err.detail ?? 'E-mail ou senha inválidos');
        },
      });
  }
}
