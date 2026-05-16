import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AdminStatsResponse } from '../models/app.models';
import { API_BASE_URL } from './api-base';

@Injectable({ providedIn: 'root' })
export class AdminService {
  constructor(private readonly http: HttpClient) {}

  getAdminStats() {
    return this.http.get<AdminStatsResponse>(`${API_BASE_URL}/admin/stats`);
  }
}
