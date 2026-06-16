export interface Pessoa {
  id: number;
  nome: string;
  email: string;
  cpf: string;
  telefone?: string;
  dataNascimento: string;
  logradouro?: string;
  numero?: string;
  bairro?: string;
  cidade: string;
  estado?: string;
  cep?: string;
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
  conteudo: T[];
  paginaAtual: number;
  tamanhoPagina: number;
  totalElementos: number;
  totalPaginas: number;
  primeira: boolean;
  ultima: boolean;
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
