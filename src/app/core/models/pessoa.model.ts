export interface Pessoa {
  id: number;
  nome: string;
  email: string;
  cpf: string;
  dataNascimento: string;
  cidade: string;
  criadoEm: string;
  atualizadoEm: string;
}

export interface PessoaRequest {
  nome: string;
  email: string;
  cpf: string;
  dataNascimento: string;
  cidade: string;
}

export interface PageResponse<T> {
  content: T[];
  pagina: number;
  tamanho: number;
  totalElementos: number;
  totalPaginas: number;
  primeiro: boolean;
  ultimo: boolean;
}

export interface PessoaFiltros {
  pagina?: number;
  tamanho?: number;
  ordenarPor?: string;
  direcao?: 'asc' | 'desc';
  nome?: string;
  cidade?: string;
}

export interface ApiError {
  type: string;
  title: string;
  status: number;
  detail: string;
  instance: string;
}
