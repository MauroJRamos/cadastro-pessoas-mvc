import { Component, input } from '@angular/core';

@Component({
  selector: 'app-pessoa-form',
  standalone: true,
  templateUrl: './pessoa-form.component.html',
  styleUrl: './pessoa-form.component.scss',
})
export class PessoaFormComponent {
  id = input<string>();
}
