import { HttpErrorResponse, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { Observable, catchError, finalize, shareReplay, switchMap, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { LoginResponse } from '../models/auth.model';

let refreshEmCurso: Observable<LoginResponse> | null = null;

function ehRotaDeAuth(url: string): boolean {
  return url.includes('/auth/login') || url.includes('/auth/refresh');
}

function anexarToken(req: HttpRequest<unknown>, token: string | null): HttpRequest<unknown> {
  return token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;
}

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);

  if (ehRotaDeAuth(req.url)) {
    return next(req);
  }

  return next(anexarToken(req, authService.getAccessToken())).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status !== 401) {
        return throwError(() => err);
      }

      if (!authService.getRefreshToken()) {
        authService.logout();
        return throwError(() => err);
      }

      if (!refreshEmCurso) {
        refreshEmCurso = authService.refresh().pipe(
          finalize(() => { refreshEmCurso = null; }),
          shareReplay(1)
        );
      }

      return refreshEmCurso.pipe(
        switchMap((resposta) => next(anexarToken(req, resposta.accessToken))),
        catchError((refreshErr) => {
          authService.logout();
          return throwError(() => refreshErr);
        })
      );
    })
  );
};
