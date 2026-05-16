import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ResumeResponse, SectionResponse } from '../models/app.models';
import { API_BASE_URL } from './api-base';

@Injectable({ providedIn: 'root' })
export class ResumeService {
  constructor(private readonly http: HttpClient) {}

  getResumes(userId: number): Observable<ResumeResponse[]> {
    return this.http.get<ResumeResponse[]>(`${API_BASE_URL}/resumes`, {
      params: new HttpParams().set('userId', userId)
    });
  }

  createResume(payload: { userId: number; title: string; summary: string; status: string }) {
    return this.http.post<ResumeResponse>(`${API_BASE_URL}/resumes`, payload);
  }

  updateResume(id: number, payload: { userId: number; title: string; summary: string; status: string }) {
    return this.http.put<ResumeResponse>(`${API_BASE_URL}/resumes/${id}`, payload);
  }

  deleteResume(id: number) {
    return this.http.delete<void>(`${API_BASE_URL}/resumes/${id}`);
  }

  duplicateResume(id: number) {
    return this.http.post<ResumeResponse>(`${API_BASE_URL}/resumes/${id}/duplicate`, {});
  }

  publishResume(id: number, isPublic: boolean) {
    const action = isPublic ? 'unpublish' : 'publish';
    return this.http.put<ResumeResponse>(`${API_BASE_URL}/resumes/${id}/${action}`, {});
  }

  getSections(resumeId: number): Observable<SectionResponse[]> {
    return this.http.get<SectionResponse[]>(`${API_BASE_URL}/sections`, {
      params: new HttpParams().set('resumeId', resumeId)
    });
  }

  saveSection(payload: { id?: number; resumeId: number; sectionName: string; content: string; displayOrder: number }) {
    if (payload.id) {
      return this.http.put<SectionResponse>(`${API_BASE_URL}/sections/${payload.id}`, payload);
    }
    return this.http.post<SectionResponse>(`${API_BASE_URL}/sections`, payload);
  }

  deleteSection(id: number) {
    return this.http.delete<void>(`${API_BASE_URL}/sections/${id}`);
  }
}
