export type ViewMode = 'builder' | 'ai' | 'jobs' | 'templates' | 'exports' | 'account' | 'admin';
export type ThemeMode = 'light' | 'dark';

export interface AuthResponse {
  token: string;
  userId: number;
  email: string;
  fullName: string;
  role: string;
}

export interface ResumeResponse {
  id: number;
  userId: number;
  title: string;
  summary: string;
  status: 'DRAFT' | 'COMPLETE';
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SectionResponse {
  id: number;
  resumeId: number;
  sectionName: string;
  content: string;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface TemplateResponse {
  templateId: number;
  name: string;
  description: string;
  thumbnailUrl: string;
  htmlLayout: string;
  cssStyles: string;
  category: string;
  isPremium: boolean;
  isActive: boolean;
  usageCount: number;
}

export interface AiRequestResponse {
  requestId: string;
  userId: number;
  resumeId: number;
  requestType: string;
  model: string;
  tokensUsed: number;
  status: string;
  aiResponse: string;
}

export interface AtsReportResponse {
  atsScore: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  recommendations: string[];
}

export interface JobMatchResponse {
  matchId: number;
  resumeId: number;
  userId: number;
  jobTitle: string;
  jobDescription: string;
  matchScore: number;
  missingSkills: string;
  recommendations: string;
  source: string;
  bookmarked: boolean;
  matchedAt: string;
}

export interface ExportResponse {
  id: number;
  jobId: string;
  resumeId: number;
  format: string;
  status: string;
  fileUrl: string;
  fileSizeKb: number;
  requestedAt: string;
  completedAt: string;
  expiresAt: string;
  errorMessage: string;
}

export interface QuotaResponse {
  userId: number;
  monthlyLimit: number;
  requestsUsed: number;
  remainingQuota: number;
  tokensUsedThisMonth: number;
}

export interface JobListingResponse {
  title: string;
  company: string;
  location: string;
  url: string;
  source: string;
}

export interface TailoringRecommendationResponse {
  jobTitle: string;
  recommendations: string;
  missingSkills: string[];
  matchScore: number;
}

export interface NotificationResponse {
  success: boolean;
  message: string;
  data: unknown;
  statusCode: number;
}

export interface NotificationItem {
  notificationId: number;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface ProfileResponse {
  userId: number;
  fullName: string;
  email: string;
  phone: string;
  role: string;
  provider: string;
  subscriptionPlan: string;
  isActive: boolean;
}

export interface AdminStatsResponse {
  totalUsers: number;
  activeUsers: number;
  suspendedUsers: number;
  totalResumes: number;
  totalTemplates: number;
}
