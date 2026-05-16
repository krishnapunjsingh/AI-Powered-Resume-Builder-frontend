import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { TemplateResponse } from '../models/app.models';
import { API_BASE_URL } from './api-base';

@Injectable({ providedIn: 'root' })
export class TemplateService {
  constructor(private readonly http: HttpClient) {}

  getTemplates() {
    return this.http.get<TemplateResponse[]>(`${API_BASE_URL}/templates`);
  }

  getTemplatesByFilter(filter: 'free' | 'premium' | 'popular') {
    return this.http.get<TemplateResponse[]>(`${API_BASE_URL}/templates/${filter}`);
  }

  incrementUsage(templateId: number) {
    return this.http.put<void>(`${API_BASE_URL}/templates/${templateId}/usage/increment`, {});
  }
}
