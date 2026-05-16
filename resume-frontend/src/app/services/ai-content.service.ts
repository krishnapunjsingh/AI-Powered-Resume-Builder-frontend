import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { AiRequestResponse, AtsReportResponse, QuotaResponse } from '../models/app.models';
import { API_BASE_URL } from './api-base';

@Injectable({ providedIn: 'root' })
export class AiContentService {
  constructor(private readonly http: HttpClient) {}

  generateSummary(payload: { userId: number; resumeId: number; resumeTitle: string; resumeText: string; targetRole: string }) {
    return this.http.post<AiRequestResponse>(`${API_BASE_URL}/ai/generate-summary`, payload);
  }

  generateBullets(payload: { userId: number; resumeId: number; sectionName: string; content: string }) {
    return this.http.post<AiRequestResponse>(`${API_BASE_URL}/ai/generate-bullets`, payload);
  }

  generateCoverLetter(payload: {
    userId: number;
    resumeId: number;
    fullName: string;
    companyName: string;
    jobTitle: string;
    resumeHighlights: string;
  }) {
    return this.http.post<AiRequestResponse>(`${API_BASE_URL}/ai/generate-cover-letter`, payload);
  }

  improveSection(payload: { userId: number; resumeId: number; sectionName: string; content: string; instructions: string }) {
    return this.http.post<AiRequestResponse>(`${API_BASE_URL}/ai/improve-section`, payload);
  }

  checkAts(payload: { userId: number; resumeId: number; resumeText: string; jobDescription: string }) {
    return this.http.post<AtsReportResponse>(`${API_BASE_URL}/ai/check-ats`, payload);
  }

  suggestSkills(payload: { userId: number; resumeId: number; resumeText: string; jobDescription: string; currentSkills: string[] }) {
    return this.http.post<AiRequestResponse>(`${API_BASE_URL}/ai/suggest-skills`, payload);
  }

  tailorResume(payload: { userId: number; resumeId: number; resumeJson: string; jobDescription: string }) {
    return this.http.post<AiRequestResponse>(`${API_BASE_URL}/ai/tailor-for-job`, payload);
  }

  translateResume(payload: { userId: number; resumeId: number; text: string; targetLanguage: string }) {
    return this.http.post<AiRequestResponse>(`${API_BASE_URL}/ai/translate`, payload);
  }

  getAiHistory(userId: number, resumeId?: number) {
    let params = new HttpParams().set('userId', userId);
    if (resumeId) {
      params = params.set('resumeId', resumeId);
    }
    return this.http.get<AiRequestResponse[]>(`${API_BASE_URL}/ai/history`, { params });
  }

  getQuota(userId: number) {
    return this.http.get<QuotaResponse>(`${API_BASE_URL}/ai/quota`, {
      params: new HttpParams().set('userId', userId)
    });
  }
}
