import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { LoginRequest, LoginResponse, RefreshRequest } from '../models/auth.model';

const ACCESS_TOKEN_KEY = 'accessToken';
const REFRESH_TOKEN_KEY = 'refreshToken';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private api = 'http://localhost:8080/auth';

  private accessToken = signal<string | null>(localStorage.getItem(ACCESS_TOKEN_KEY));
  private refreshTokenValue = signal<string | null>(localStorage.getItem(REFRESH_TOKEN_KEY));

  isAuthenticated = computed(() => !!this.accessToken());

  login(dados: LoginRequest) {
    return this.http
      .post<LoginResponse>(`${this.api}/login`, dados)
      .pipe(tap((resposta) => this.armazenarTokens(resposta)));
  }

  refresh() {
    const dados: RefreshRequest = { refreshToken: this.refreshTokenValue() ?? '' };
    return this.http
      .post<LoginResponse>(`${this.api}/refresh`, dados)
      .pipe(tap((resposta) => this.armazenarTokens(resposta)));
  }

  logout(): void {
    this.accessToken.set(null);
    this.refreshTokenValue.set(null);
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    this.router.navigate(['/login']);
  }

  getAccessToken(): string | null {
    return this.accessToken();
  }

  getRefreshToken(): string | null {
    return this.refreshTokenValue();
  }

  private armazenarTokens(resposta: LoginResponse): void {
    this.accessToken.set(resposta.accessToken);
    this.refreshTokenValue.set(resposta.refreshToken);
    localStorage.setItem(ACCESS_TOKEN_KEY, resposta.accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, resposta.refreshToken);
  }
}
