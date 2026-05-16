import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AuthResponse, ProfileResponse } from '../models/app.models';
import { API_BASE_URL } from './api-base';

@Injectable({ providedIn: 'root' })
export class AuthService {
  constructor(private readonly http: HttpClient) {}

  readonly googleLoginUrl = 'http://localhost:8081/oauth2/authorization/google';

  register(payload: { fullName: string; email: string; password: string; role: string }) {
    return this.http.post<{ message: string }>(`${API_BASE_URL}/auth/register`, payload);
  }

  verifyEmail(payload: { email: string; otp: string }) {
    return this.http.post<{ message: string }>(`${API_BASE_URL}/auth/verify-email`, payload);
  }

  resendOtp(payload: { email: string }) {
    return this.http.post<{ message: string }>(`${API_BASE_URL}/auth/resend-otp`, payload);
  }

  login(payload: { email: string; password: string }): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${API_BASE_URL}/auth/login`, payload);
  }

  profile() {
    return this.http.get<ProfileResponse>(`${API_BASE_URL}/auth/profile`);
  }

  updateProfile(payload: { fullName: string; phone: string }) {
    return this.http.put<ProfileResponse>(`${API_BASE_URL}/auth/profile`, payload);
  }

  changePassword(payload: { currentPassword: string; newPassword: string }) {
    return this.http.put<{ message: string }>(`${API_BASE_URL}/auth/password`, payload);
  }

  updateSubscription(subscriptionPlan: string) {
    return this.http.put<ProfileResponse>(`${API_BASE_URL}/auth/subscription`, { subscriptionPlan });
  }

  logout() {
    return this.http.post<{ message: string }>(`${API_BASE_URL}/auth/logout`, {});
  }
}
