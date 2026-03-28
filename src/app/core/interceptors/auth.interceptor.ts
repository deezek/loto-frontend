import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // 1. Récupère le token
  const auth = inject(AuthService);
  const token = auth.getToken();

  // 2. Si pas de token, laisse passer la requête telle quelle
  if (!token) {
    return next(req);
  }

  // 3. Clone la requête en ajoutant le header Authorization
  const reqWithToken = req.clone({
    setHeaders: {
      Authorization: `Bearer ${token}`,
    },
  });

  // 4. Passe la requête modifiée au suivant
  return next(reqWithToken);
};
