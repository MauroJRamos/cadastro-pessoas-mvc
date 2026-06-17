# CLAUDE.md — pessoa-app (Frontend Angular 18)

## Contexto do projeto
- **O que é:** Frontend Angular para gerenciamento de cadastro de pessoas
- **Backend:** Spring Boot REST API em http://localhost:8080
- **Autenticação:** Sem JWT por enquanto — incluir quando backend implementar
- **Documentação da API:** http://localhost:8080/swagger-ui.html
- **Perfil de desenvolvimento:** H2 em memória (rodar com `mvn spring-boot:run`)

---

## Stack
- Angular 18 com Standalone Components — SEM NgModules
- TypeScript strict mode
- SCSS com arquivos externos para features, inline para shared
- Signals para estado reativo — sem NgRx
- RxJS apenas para HTTP (via HttpClient) — converter para Signal com toSignal()

---

## API — Contrato completo

### Base URL
```
http://localhost:8080/api/v1
```

### Entidade Pessoa
```typescript
// Modelo base — usar em toda a aplicação
export interface Pessoa {
  id: number;
  nome: string;
  email: string;
  cpf: string;
  dataNascimento: string; // formato: YYYY-MM-DD
  cidade: string;
  criadoEm: string;       // ISO 8601
  atualizadoEm: string;   // ISO 8601
}

// Request — criar/atualizar
export interface PessoaRequest {
  nome: string;
  email: string;
  cpf: string;
  dataNascimento: string;
  cidade: string;
}

// Response paginado — GET /api/v1/pessoas
export interface PageResponse<T> {
  content: T[];
  pagina: number;
  tamanho: number;
  totalElementos: number;
  totalPaginas: number;
  primeiro: boolean;
  ultimo: boolean;
}

// Parâmetros de listagem
export interface PessoaFiltros {
  pagina?: number;       // default: 0
  tamanho?: number;      // default: 10
  ordenarPor?: string;   // default: 'nome'
  direcao?: 'asc'|'desc'; // default: 'asc'
  nome?: string;         // filtro parcial
  cidade?: string;       // filtro exato
}
```

### Endpoints
| Método | Endpoint | Descrição |
|--------|----------|-----------|
| POST | /api/v1/pessoas | Criar pessoa |
| GET | /api/v1/pessoas/{id} | Buscar por ID |
| GET | /api/v1/pessoas | Listar com paginação e filtros |
| PUT | /api/v1/pessoas/{id} | Atualizar pessoa |
| DELETE | /api/v1/pessoas/{id} | Deletar pessoa |

### Erros — RFC 7807 (retorno padrão do backend)
```typescript
export interface ApiError {
  type: string;
  title: string;
  status: number;
  detail: string;
  instance: string;
}
```

---

## Padrões obrigatórios

### Componentes
- SEMPRE `standalone: true`
- NUNCA criar `*.module.ts`
- `imports[]` no próprio componente
- Templates: `@if`, `@for`, `@switch` — NUNCA `*ngIf`, `*ngFor`
- NUNCA importar `CommonModule`

### Signals (estado)
- Estado local: `signal<Tipo>(valorInicial)`
- Derivados: `computed(() => ...)`
- Efeitos: `effect(() => ...)` — como field privado readonly
- `.set(valor)` para substituir, `.update(fn)` para derivar do anterior
- NUNCA `BehaviorSubject` para estado local

### `effect()` com escrita de signals — CRÍTICO
O Angular 18 proíbe escrever em signals de dentro do contexto reativo de um `effect()`.
Qualquer função chamada diretamente pelo effect que chame `.set()` ou `.update()` vai lançar `NG0600` silenciosamente, abortando o effect sem executar a lógica.

**Solução obrigatória:** envolver a chamada com `untracked()`.

```typescript
// ✅ CORRETO — untracked() isola a chamada do contexto reativo
constructor() {
  effect(() => {
    const id = this.id();
    if (id) untracked(() => this.carregar(Number(id)));
  });
}

// ❌ PROIBIDO — this.carregar() chama .set() internamente → NG0600
constructor() {
  effect(() => {
    const id = this.id();
    if (id) this.carregar(Number(id)); // lança NG0600, form fica em branco
  });
}
```

Importar sempre: `import { ..., untracked } from '@angular/core';`

### Parâmetros de rota — CRÍTICO
- SEMPRE `input.required<string>()` — NUNCA `ActivatedRoute + subscribe`
- Requer `withComponentInputBinding()` no `app.config.ts` (já configurado)

```typescript
// ✅ CORRETO — untracked() obrigatório quando a função chamada escreve em signals
export class PessoaDetalheComponent {
  id = input.required<string>();

  constructor() {
    effect(() => {
      const id = Number(this.id());
      untracked(() => this.carregar(id));
    });
  }
}

// ❌ PROIBIDO
constructor(private route: ActivatedRoute) {
  this.route.paramMap.subscribe(...); // memory leak
}
```

### Services
- `inject()` sempre — nunca construtor com parâmetros
- `@Injectable({ providedIn: 'root' })`
- Tipagem explícita obrigatória em todo HTTP

```typescript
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
```

### RxJS e subscriptions
- PREFERIR `toSignal()` para leituras simples
- `takeUntilDestroyed()` se precisar de subscribe manual
- NUNCA subscribe sem cleanup

```typescript
// ✅ toSignal para leitura simples (sem paginação reativa)
pessoas = toSignal(this.pessoaService.listar(), { initialValue: null });

// ✅ subscribe com cleanup para ações com parâmetros reativos
private destroyRef = inject(DestroyRef);

carregarComFiltros(filtros: PessoaFiltros) {
  this.pessoaService.listar(filtros)
    .pipe(takeUntilDestroyed(this.destroyRef))
    .subscribe({
      next: (page) => this.pageData.set(page),
      error: (err) => this.erro.set(err.error?.detail ?? 'Erro ao carregar')
    });
}
```

### Inputs/Outputs
- SEMPRE signal-based: `input()`, `input.required()`, `output()`
- NUNCA `@Input()`, `@Output()` em código novo

### Guards
- SEMPRE funções — nunca classes

### Interceptors  
- SEMPRE funções — nunca classes

---

## Estrutura de pastas

```
src/app/
├── app.component.ts
├── app.config.ts
├── app.routes.ts
│
├── core/
│   ├── services/
│   │   └── pessoa.service.ts
│   ├── models/
│   │   └── pessoa.model.ts      ← interfaces Pessoa, PessoaRequest, PageResponse, ApiError
│   ├── guards/
│   └── interceptors/
│       └── error.interceptor.ts ← trata erros RFC 7807 globalmente
│
├── features/
│   └── pessoas/
│       ├── lista/
│       │   ├── pessoas-lista.component.ts
│       │   ├── pessoas-lista.component.html
│       │   └── pessoas-lista.component.scss
│       ├── detalhe/
│       │   ├── pessoa-detalhe.component.ts
│       │   ├── pessoa-detalhe.component.html
│       │   └── pessoa-detalhe.component.scss
│       └── form/
│           ├── pessoa-form.component.ts   ← usado para criar E editar
│           ├── pessoa-form.component.html
│           └── pessoa-form.component.scss
│
└── shared/
    ├── components/
    │   ├── loading/          ← spinner reutilizável
    │   ├── empty-state/      ← mensagem "nenhum resultado"
    │   └── paginacao/        ← componente de paginação reutilizável
    └── pipes/
        └── cpf-mask.pipe.ts  ← formata CPF: 000.000.000-00
```

---

## Rotas

```typescript
// app.routes.ts
export const routes: Routes = [
  { path: '', redirectTo: 'pessoas', pathMatch: 'full' },
  {
    path: 'pessoas',
    loadComponent: () => import('./features/pessoas/lista/pessoas-lista.component')
      .then(m => m.PessoasListaComponent),
  },
  {
    path: 'pessoas/nova',
    loadComponent: () => import('./features/pessoas/form/pessoa-form.component')
      .then(m => m.PessoaFormComponent),
  },
  {
    path: 'pessoas/:id',
    loadComponent: () => import('./features/pessoas/detalhe/pessoa-detalhe.component')
      .then(m => m.PessoaDetalheComponent),
  },
  {
    path: 'pessoas/:id/editar',
    loadComponent: () => import('./features/pessoas/form/pessoa-form.component')
      .then(m => m.PessoaFormComponent),
  },
  { path: '**', redirectTo: 'pessoas' },
];
```

---

## Templates e Estilos
- Features: arquivos externos (`templateUrl` + `styleUrl` — singular)
- Shared: inline no `.ts`
- NUNCA `styleUrls` (plural/array) — é legado

---

## Comandos úteis

```bash
npm start
ng generate component features/pessoas/lista/pessoas-lista --standalone
ng generate component features/pessoas/detalhe/pessoa-detalhe --standalone
ng generate component features/pessoas/form/pessoa-form --standalone
ng generate component shared/components/paginacao --standalone --inline-template --inline-style
ng generate service core/services/pessoa
ng generate interceptor core/interceptors/error --functional
ng generate pipe shared/pipes/cpf-mask --standalone
ng build --configuration production
```

---

## O que NUNCA fazer
- NÃO criar `*.module.ts`
- NÃO usar `NgModule`, `declarations`, `forRoot()`, `forChild()`
- NÃO importar `CommonModule`, `BrowserModule`, `HttpClientModule`
- NÃO usar `*ngIf`, `*ngFor`, `*ngSwitch`
- NÃO usar `BehaviorSubject` para estado local
- NÃO usar construtor para injeção de dependência
- NÃO usar `ActivatedRoute + subscribe` para params de rota
- NÃO fazer `subscribe()` sem `takeUntilDestroyed()` ou `toSignal()`
- NÃO usar `@Input()` / `@Output()` em componentes novos
- NÃO usar `styleUrls` (array) — usar `styleUrl` (singular)
- NÃO tratar erros individualmente em cada componente — usar interceptor global
- NÃO chamar funções que escrevem em signals diretamente dentro de `effect()` — sempre envolver com `untracked()`
