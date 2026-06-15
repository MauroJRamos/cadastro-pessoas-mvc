import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { ApiError } from '../models/pessoa.model';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      const apiError: ApiError = err.error ?? {
        type: 'about:blank',
        title: 'Erro inesperado',
        status: err.status,
        detail: err.message,
        instance: req.url,
      };
      return throwError(() => apiError);
    })
  );
};
