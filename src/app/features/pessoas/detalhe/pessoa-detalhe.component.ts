import { Component, input } from '@angular/core';

@Component({
  selector: 'app-pessoa-detalhe',
  standalone: true,
  templateUrl: './pessoa-detalhe.component.html',
  styleUrl: './pessoa-detalhe.component.scss',
})
export class PessoaDetalheComponent {
  id = input.required<string>();
}
