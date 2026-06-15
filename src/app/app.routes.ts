import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'pessoas', pathMatch: 'full' },
  {
    path: 'pessoas',
    loadComponent: () =>
      import('./features/pessoas/lista/pessoas-lista.component').then(
        (m) => m.PessoasListaComponent
      ),
  },
  {
    path: 'pessoas/nova',
    loadComponent: () =>
      import('./features/pessoas/form/pessoa-form.component').then(
        (m) => m.PessoaFormComponent
      ),
  },
  {
    path: 'pessoas/:id',
    loadComponent: () =>
      import('./features/pessoas/detalhe/pessoa-detalhe.component').then(
        (m) => m.PessoaDetalheComponent
      ),
  },
  {
    path: 'pessoas/:id/editar',
    loadComponent: () =>
      import('./features/pessoas/form/pessoa-form.component').then(
        (m) => m.PessoaFormComponent
      ),
  },
  { path: '**', redirectTo: 'pessoas' },
];
