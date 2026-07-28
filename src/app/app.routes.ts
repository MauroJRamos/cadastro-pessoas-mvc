import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'pessoas', pathMatch: 'full' },
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'pessoas',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/pessoas/lista/pessoas-lista.component').then(
        (m) => m.PessoasListaComponent
      ),
  },
  {
    path: 'pessoas/nova',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/pessoas/form/pessoa-form.component').then(
        (m) => m.PessoaFormComponent
      ),
  },
  {
    path: 'pessoas/:id',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/pessoas/detalhe/pessoa-detalhe.component').then(
        (m) => m.PessoaDetalheComponent
      ),
  },
  {
    path: 'pessoas/:id/editar',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/pessoas/form/pessoa-form.component').then(
        (m) => m.PessoaFormComponent
      ),
  },
  { path: '**', redirectTo: 'pessoas' },
];
