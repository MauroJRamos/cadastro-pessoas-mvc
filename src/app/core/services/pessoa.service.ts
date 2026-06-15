import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { PageResponse, Pessoa, PessoaFiltros, PessoaRequest } from '../models/pessoa.model';

@Injectable({ providedIn: 'root' })
export class PessoaService {
  private http = inject(HttpClient);
  private api = 'http://localhost:8080/api/v1/pessoas';

  listar(filtros: PessoaFiltros = {}) {
    return this.http.get<PageResponse<Pessoa>>(this.api, { params: { ...filtros } });
  }

  buscarPorId(id: number) {
    return this.http.get<Pessoa>(`${this.api}/${id}`);
  }

  criar(dados: PessoaRequest) {
    return this.http.post<Pessoa>(this.api, dados);
  }

  atualizar(id: number, dados: PessoaRequest) {
    return this.http.put<Pessoa>(`${this.api}/${id}`, dados);
  }

  deletar(id: number) {
    return this.http.delete<void>(`${this.api}/${id}`);
  }
}
