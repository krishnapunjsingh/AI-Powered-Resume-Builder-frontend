import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ExportResponse } from '../models/app.models';
import { API_BASE_URL } from './api-base';

@Injectable({ providedIn: 'root' })
export class ExportService {
  constructor(private readonly http: HttpClient) {}

  submitExport(payload: { resumeId: number; format: string; templateId?: number; customizations?: string }) {
    return this.http.post<ExportResponse>(`${API_BASE_URL}/exports`, payload);
  }

  getUserExports() {
    return this.http.get<ExportResponse[]>(`${API_BASE_URL}/exports/user`);
  }

  getExportStatus(jobId: string) {
    return this.http.get<ExportResponse>(`${API_BASE_URL}/exports/job/${jobId}`);
  }

  downloadExport(jobId: string) {
    return this.http.get<ExportResponse>(`${API_BASE_URL}/exports/download/${jobId}`);
  }

  downloadExportFile(jobId: string) {
    return this.http.get(`${API_BASE_URL}/exports/file/${jobId}`, {
      responseType: 'blob'
    });
  }

  deleteExport(jobId: string) {
    return this.http.delete<void>(`${API_BASE_URL}/exports/${jobId}`);
  }
}
