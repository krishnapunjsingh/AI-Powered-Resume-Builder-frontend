import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const token = localStorage.getItem('resumeai_token');
  const userId = localStorage.getItem('resumeai_user_id');

  const headers: Record<string, string> = {};
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  if (userId) {
    headers['X-User-Id'] = userId;
  }

  return next(Object.keys(headers).length ? request.clone({ setHeaders: headers }) : request);
};
