import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { JobListingResponse, JobMatchResponse, TailoringRecommendationResponse } from '../models/app.models';
import { API_BASE_URL } from './api-base';

@Injectable({ providedIn: 'root' })
export class JobMatchService {
  constructor(private readonly http: HttpClient) {}

  analyzeJob(payload: {
    userId: number;
    resumeId: number;
    jobTitle: string;
    jobDescription: string;
    resumeContent: string;
    source: string;
    location: string;
    keywords: string;
  }) {
    return this.http.post<JobMatchResponse>(`${API_BASE_URL}/job-matches/analyze`, payload);
  }

  getJobMatches(userId: number) {
    return this.http.get<JobMatchResponse[]>(`${API_BASE_URL}/job-matches/user/${userId}`);
  }

  bookmarkMatch(id: number) {
    return this.http.post<JobMatchResponse>(`${API_BASE_URL}/job-matches/${id}/bookmark`, {});
  }

  fetchJobs(source: 'linkedin' | 'naukri', keywords: string, location: string) {
    return this.http.post<JobListingResponse[]>(`${API_BASE_URL}/job-matches/fetch/${source}`, {}, {
      params: new HttpParams().set('keywords', keywords).set('location', location)
    });
  }

  getTailoringRecommendations(jobTitle: string, jobDescription: string, resumeContent: string) {
    return this.http.get<TailoringRecommendationResponse>(`${API_BASE_URL}/job-matches/recommendations`, {
      params: new HttpParams()
        .set('jobTitle', jobTitle)
        .set('jobDescription', jobDescription)
        .set('resumeContent', resumeContent)
    });
  }
}
