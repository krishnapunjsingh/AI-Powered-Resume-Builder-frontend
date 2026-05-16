import { computed, Injectable, signal } from '@angular/core';
import {
  AiRequestResponse,
  AdminStatsResponse,
  AtsReportResponse,
  ExportResponse,
  JobListingResponse,
  JobMatchResponse,
  NotificationResponse,
  ProfileResponse,
  QuotaResponse,
  ResumeResponse,
  SectionResponse,
  TailoringRecommendationResponse,
  TemplateResponse,
  ThemeMode,
  ViewMode
} from '../models/app.models';
import { AdminService } from './admin.service';
import { AiContentService } from './ai-content.service';
import { AuthService } from './auth.service';
import { ExportService } from './export.service';
import { JobMatchService } from './job-match.service';
import { NotificationService } from './notification.service';
import { ResumeService } from './resume.service';
import { TemplateService } from './template.service';

@Injectable({ providedIn: 'root' })
export class AppStateService {
  readonly theme = signal<ThemeMode>((localStorage.getItem('resumeai_theme') as ThemeMode) || 'light');
  readonly token = signal(localStorage.getItem('resumeai_token') ?? '');
  readonly userId = signal(Number(localStorage.getItem('resumeai_user_id') ?? 0));
  readonly userName = signal(localStorage.getItem('resumeai_user_name') ?? '');
  readonly role = signal(localStorage.getItem('resumeai_role') ?? '');
  readonly view = signal<ViewMode>('builder');
  readonly loading = signal(false);
  readonly notice = signal('');
  readonly error = signal('');

  readonly resumes = signal<ResumeResponse[]>([]);
  readonly selectedResume = signal<ResumeResponse | null>(null);
  readonly sections = signal<SectionResponse[]>([]);
  readonly templates = signal<TemplateResponse[]>([]);
  readonly selectedTemplate = signal<TemplateResponse | null>(null);
  readonly aiResult = signal<AiRequestResponse | null>(null);
  readonly aiHistory = signal<AiRequestResponse[]>([]);
  readonly atsReport = signal<AtsReportResponse | null>(null);
  readonly quota = signal<QuotaResponse | null>(null);
  readonly jobMatches = signal<JobMatchResponse[]>([]);
  readonly jobListings = signal<JobListingResponse[]>([]);
  readonly tailoring = signal<TailoringRecommendationResponse | null>(null);
  readonly exportResult = signal<ExportResponse | null>(null);
  readonly exports = signal<ExportResponse[]>([]);
  readonly profile = signal<ProfileResponse | null>(null);
  readonly notifications = signal<NotificationResponse | null>(null);
  readonly unreadCount = signal(0);
  readonly adminStats = signal<AdminStatsResponse | null>(null);

  authMode: 'login' | 'register' = 'login';
  authForm = {
    fullName: '',
    email: '',
    password: '',
    role: 'USER',
    otp: ''
  };
  registrationOtpPending = false;
  registrationEmail = '';

  resumeForm = {
    title: 'Software Developer Resume',
    summary: 'Results-focused developer with experience building clean, reliable applications.',
    status: 'DRAFT'
  };

  sectionForm = {
    id: 0,
    sectionName: 'Experience',
    content: 'Built and maintained production features with Java, Spring Boot, Angular, and SQL.',
    displayOrder: 1
  };

  aiForm = {
    targetRole: 'Java Developer',
    instructions: 'Make this section stronger, measurable, and ATS friendly.',
    jobDescription: 'We need a Java developer with Spring Boot, REST APIs, Angular, SQL, and cloud experience.',
    companyName: 'Acme Technologies',
    targetLanguage: 'Hindi',
    currentSkills: 'Java, Spring Boot, Angular, SQL'
  };

  jobForm = {
    jobTitle: 'Java Full Stack Developer',
    location: 'Remote',
    source: 'Manual',
    keywords: 'Java, Spring Boot, Angular, REST, SQL',
    jobDescription: 'Looking for a full stack engineer with Java, Spring Boot, Angular, REST APIs, SQL, and deployment experience.'
  };

  exportForm = {
    format: 'PDF',
    templateId: 0
  };

  profileForm = {
    fullName: '',
    phone: '',
    subscriptionPlan: 'FREE',
    currentPassword: '',
    newPassword: ''
  };

  readonly isLoggedIn = computed(() => Boolean(this.token() && this.userId()));
  readonly isAdmin = computed(() => this.role() === 'ADMIN');
  readonly accountInitials = computed(() => {
    const name = this.profile()?.fullName || this.userName() || 'ResumeAI User';
    return name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('');
  });
  readonly activeResumeCount = computed(() => this.resumes().filter((resume) => resume.status === 'COMPLETE').length);
  readonly publicResumeCount = computed(() => this.resumes().filter((resume) => resume.isPublic).length);
  readonly completedExportCount = computed(() => this.exports().filter((item) => item.status === 'COMPLETED').length);
  readonly freeTemplateCount = computed(() => this.templates().filter((template) => !template.isPremium).length);
  readonly premiumTemplateCount = computed(() => this.templates().filter((template) => template.isPremium).length);
  readonly quotaPercent = computed(() => {
    const quota = this.quota();
    if (!quota?.monthlyLimit) {
      return 0;
    }
    return Math.min(100, Math.round((quota.requestsUsed / quota.monthlyLimit) * 100));
  });
  readonly resumeText = computed(() => {
    const resume = this.selectedResume();
    const heading = resume ? `${resume.title}\n${resume.summary ?? ''}` : '';
    const body = this.sections()
      .sort((a, b) => a.displayOrder - b.displayOrder)
      .map((section) => `${section.sectionName}\n${section.content}`)
      .join('\n\n');
    return [heading, body].filter(Boolean).join('\n\n');
  });

  constructor(
    private readonly auth: AuthService,
    private readonly resumesApi: ResumeService,
    private readonly templatesApi: TemplateService,
    private readonly aiApi: AiContentService,
    private readonly jobsApi: JobMatchService,
    private readonly exportsApi: ExportService,
    private readonly notificationsApi: NotificationService,
    private readonly adminApi: AdminService
  ) {}

  initialize(): void {
    this.applyTheme(this.theme());
    if (this.isLoggedIn()) {
      this.refreshWorkspace();
    }
  }

  toggleTheme(): void {
    const nextTheme = this.theme() === 'dark' ? 'light' : 'dark';
    this.theme.set(nextTheme);
    localStorage.setItem('resumeai_theme', nextTheme);
    this.applyTheme(nextTheme);
  }

  submitAuth(): void {
    this.clearMessages();
    this.loading.set(true);

    if (this.authMode === 'register') {
      if (this.registrationOtpPending) {
        this.verifyRegistrationOtp();
        return;
      }

      this.auth.register(this.authForm).subscribe({
        next: () => {
          this.registrationOtpPending = true;
          this.registrationEmail = this.authForm.email;
          this.authForm.otp = '';
          this.notice.set('Account created. Enter the OTP sent to your email to verify registration.');
        },
        error: (err) => this.handleError(err, 'Registration failed.'),
        complete: () => this.loading.set(false)
      });
      return;
    }

    this.login();
  }

  verifyRegistrationOtp(): void {
    this.auth.verifyEmail({ email: this.registrationEmail || this.authForm.email, otp: this.authForm.otp }).subscribe({
      next: () => {
        this.notice.set('Email verified. Logging you in now.');
        this.registrationOtpPending = false;
        this.registrationEmail = '';
        this.login();
      },
      error: (err) => this.handleError(err, 'OTP verification failed.'),
      complete: () => this.loading.set(false)
    });
  }

  resendRegistrationOtp(): void {
    this.clearMessages();
    const email = this.registrationEmail || this.authForm.email;
    if (!email) {
      this.error.set('Enter your email first.');
      return;
    }
    this.loading.set(true);
    this.auth.resendOtp({ email }).subscribe({
      next: () => this.notice.set('A new OTP has been sent to your email.'),
      error: (err) => this.handleError(err, 'Could not resend OTP.'),
      complete: () => this.loading.set(false)
    });
  }

  resetRegistrationVerification(): void {
    this.registrationOtpPending = false;
    this.registrationEmail = '';
    this.authForm.otp = '';
  }

  login(): void {
    this.loading.set(true);
    this.auth.login({ email: this.authForm.email, password: this.authForm.password }).subscribe({
      next: (response) => {
        this.storeAuthSession(response);
        this.notice.set(`Welcome, ${response.fullName}.`);
        this.refreshWorkspace();
      },
      error: (err) => this.handleError(err, 'Login failed.'),
      complete: () => this.loading.set(false)
    });
  }

  startGoogleLogin(): void {
    window.location.href = this.auth.googleLoginUrl;
  }

  completeOAuthLogin(response: { token: string; userId: number; email: string; fullName: string; role: string }): void {
    this.clearMessages();
    this.storeAuthSession(response);
    this.notice.set(`Welcome, ${response.fullName}.`);
    this.refreshWorkspace();
  }

  logout(): void {
    if (this.token()) {
      this.auth.logout().subscribe({ error: () => undefined });
    }
    localStorage.removeItem('resumeai_token');
    localStorage.removeItem('resumeai_user_id');
    localStorage.removeItem('resumeai_user_name');
    localStorage.removeItem('resumeai_role');
    this.token.set('');
    this.userId.set(0);
    this.userName.set('');
    this.role.set('');
    this.resumes.set([]);
    this.sections.set([]);
    this.selectedResume.set(null);
  }

  refreshWorkspace(): void {
    this.loadResumes();
    this.loadTemplates();
    this.loadProfile();
    this.loadQuota();
    this.loadNotifications();
    if (this.isAdmin()) {
      this.loadAdminStats();
    }
  }

  loadResumes(): void {
    if (!this.userId()) {
      return;
    }
    this.loading.set(true);
    this.resumesApi.getResumes(this.userId()).subscribe({
      next: (resumes) => {
        this.resumes.set(resumes);
        const current = this.selectedResume();
        const selected = current ? resumes.find((resume) => resume.id === current.id) : resumes[0];
        if (selected) {
          this.selectResume(selected);
        }
      },
      error: (err) => this.handleError(err, 'Could not load resumes.'),
      complete: () => this.loading.set(false)
    });
  }

  selectResume(resume: ResumeResponse): void {
    this.selectedResume.set(resume);
    this.resumeForm = {
      title: resume.title,
      summary: resume.summary ?? '',
      status: resume.status
    };
    this.loadSections(resume.id);
  }

  saveResume(): void {
    this.clearMessages();
    const payload = { ...this.resumeForm, userId: this.userId() };
    const selected = this.selectedResume();
    const request = selected ? this.resumesApi.updateResume(selected.id, payload) : this.resumesApi.createResume(payload);

    this.loading.set(true);
    request.subscribe({
      next: (resume) => {
        this.notice.set(selected ? 'Resume updated.' : 'Resume created.');
        this.selectedResume.set(resume);
        this.createActivityNotification(
          selected ? 'RESUME_UPDATED' : 'RESUME_CREATED',
          selected ? 'Resume updated' : 'Resume created',
          `"${resume.title}" was ${selected ? 'updated' : 'created'} successfully.`,
          resume.id,
          'RESUME'
        );
        this.loadResumes();
      },
      error: (err) => this.handleError(err, 'Could not save resume.'),
      complete: () => this.loading.set(false)
    });
  }

  newResume(): void {
    this.selectedResume.set(null);
    this.sections.set([]);
    this.resumeForm = {
      title: 'Untitled Resume',
      summary: '',
      status: 'DRAFT'
    };
    this.resetSectionForm();
  }

  deleteResume(resume: ResumeResponse): void {
    this.resumesApi.deleteResume(resume.id).subscribe({
      next: () => {
        this.notice.set('Resume deleted.');
        this.createActivityNotification(
          'RESUME_DELETED',
          'Resume deleted',
          `"${resume.title}" was deleted.`,
          resume.id,
          'RESUME'
        );
        this.selectedResume.set(null);
        this.loadResumes();
      },
      error: (err) => this.handleError(err, 'Could not delete resume.')
    });
  }

  duplicateResume(resume: ResumeResponse): void {
    this.resumesApi.duplicateResume(resume.id).subscribe({
      next: (copy) => {
        this.notice.set('Resume duplicated.');
        this.selectedResume.set(copy);
        this.createActivityNotification(
          'RESUME_DUPLICATED',
          'Resume duplicated',
          `"${resume.title}" was duplicated as "${copy.title}".`,
          copy.id,
          'RESUME'
        );
        this.loadResumes();
      },
      error: (err) => this.handleError(err, 'Could not duplicate resume.')
    });
  }

  publishResume(resume: ResumeResponse): void {
    this.resumesApi.publishResume(resume.id, resume.isPublic).subscribe({
      next: (updated) => {
        this.notice.set(updated.isPublic ? 'Resume published.' : 'Resume unpublished.');
        this.selectedResume.set(updated);
        this.createActivityNotification(
          updated.isPublic ? 'RESUME_PUBLISHED' : 'RESUME_UNPUBLISHED',
          updated.isPublic ? 'Resume published' : 'Resume unpublished',
          `"${updated.title}" is now ${updated.isPublic ? 'public' : 'private'}.`,
          updated.id,
          'RESUME'
        );
        this.loadResumes();
      },
      error: (err) => this.handleError(err, 'Could not change publish status.')
    });
  }

  loadSections(resumeId: number): void {
    this.resumesApi.getSections(resumeId).subscribe({
      next: (sections) => this.sections.set(sections.sort((a, b) => a.displayOrder - b.displayOrder)),
      error: (err) => this.handleError(err, 'Could not load sections.')
    });
  }

  editSection(section: SectionResponse): void {
    this.sectionForm = {
      id: section.id,
      sectionName: section.sectionName,
      content: section.content,
      displayOrder: section.displayOrder
    };
  }

  resetSectionForm(): void {
    this.sectionForm = {
      id: 0,
      sectionName: 'Experience',
      content: '',
      displayOrder: this.sections().length + 1
    };
  }

  saveSection(): void {
    const resume = this.selectedResume();
    if (!resume) {
      this.error.set('Create or select a resume first.');
      return;
    }

    this.resumesApi.saveSection({ ...this.sectionForm, resumeId: resume.id }).subscribe({
      next: () => {
        this.notice.set(this.sectionForm.id ? 'Section updated.' : 'Section added.');
        this.createActivityNotification(
          this.sectionForm.id ? 'SECTION_UPDATED' : 'SECTION_CREATED',
          this.sectionForm.id ? 'Section updated' : 'Section added',
          `${this.sectionForm.sectionName} was saved on "${resume.title}".`,
          resume.id,
          'SECTION'
        );
        this.resetSectionForm();
        this.loadSections(resume.id);
      },
      error: (err) => this.handleError(err, 'Could not save section.')
    });
  }

  deleteSection(section: SectionResponse): void {
    const resume = this.selectedResume();
    this.resumesApi.deleteSection(section.id).subscribe({
      next: () => {
        this.notice.set('Section deleted.');
        this.createActivityNotification(
          'SECTION_DELETED',
          'Section deleted',
          `${section.sectionName} was removed from your resume.`,
          section.id,
          'SECTION'
        );
        if (resume) {
          this.loadSections(resume.id);
        }
      },
      error: (err) => this.handleError(err, 'Could not delete section.')
    });
  }

  loadTemplates(): void {
    this.templatesApi.getTemplates().subscribe({
      next: (templates) => this.templates.set(templates),
      error: () => this.templates.set([])
    });
  }

  loadTemplatesByFilter(filter: 'free' | 'premium' | 'popular'): void {
    this.templatesApi.getTemplatesByFilter(filter).subscribe({
      next: (templates) => this.templates.set(templates),
      error: (err) => this.handleError(err, 'Could not load templates.')
    });
  }

  selectTemplate(template: TemplateResponse): void {
    this.selectedTemplate.set(template);
    this.exportForm.templateId = template.templateId;
    this.notice.set(`${template.name} selected for your next export.`);
    this.createActivityNotification(
      'TEMPLATE_SELECTED',
      'Template selected',
      `${template.name} was selected for your next export.`,
      template.templateId,
      'TEMPLATE'
    );
    this.templatesApi.incrementUsage(template.templateId).subscribe({
      next: () => this.loadTemplates(),
      error: () => undefined
    });
  }

  generateSummary(): void {
    const resume = this.requireResume();
    if (!resume) {
      return;
    }
    this.aiApi.generateSummary({
      userId: this.userId(),
      resumeId: resume.id,
      resumeTitle: resume.title,
      resumeText: this.resumeText(),
      targetRole: this.aiForm.targetRole
    }).subscribe({
      next: (result) => {
        this.aiResult.set(result);
        this.notice.set('AI summary generated.');
        this.createActivityNotification(
          'AI_SUMMARY_GENERATED',
          'AI summary generated',
          `A new AI summary was generated for "${resume.title}".`,
          resume.id,
          'AI_REQUEST'
        );
      },
      error: (err) => this.handleError(err, 'AI summary failed.')
    });
  }

  improveSelectedSection(): void {
    const resume = this.requireResume();
    if (!resume) {
      return;
    }
    this.aiApi.improveSection({
      userId: this.userId(),
      resumeId: resume.id,
      sectionName: this.sectionForm.sectionName,
      content: this.sectionForm.content || this.resumeText(),
      instructions: this.aiForm.instructions
    }).subscribe({
      next: (result) => {
        this.aiResult.set(result);
        this.notice.set('Section improvement generated.');
        this.createActivityNotification(
          'AI_SECTION_IMPROVED',
          'Section improvement ready',
          `AI suggestions were generated for ${this.sectionForm.sectionName}.`,
          resume.id,
          'AI_REQUEST'
        );
      },
      error: (err) => this.handleError(err, 'AI improvement failed.')
    });
  }

  generateBullets(): void {
    const resume = this.requireResume();
    if (!resume) {
      return;
    }
    this.aiApi.generateBullets({
      userId: this.userId(),
      resumeId: resume.id,
      sectionName: this.sectionForm.sectionName,
      content: this.sectionForm.content || this.resumeText()
    }).subscribe({
      next: (result) => this.storeAiResult(result, 'Bullet points generated.', 'AI_BULLETS_GENERATED', 'Bullet points generated', `AI bullet points were generated for "${resume.title}".`, resume.id),
      error: (err) => this.handleError(err, 'Bullet generation failed.')
    });
  }

  generateCoverLetter(): void {
    const resume = this.requireResume();
    if (!resume) {
      return;
    }
    this.aiApi.generateCoverLetter({
      userId: this.userId(),
      resumeId: resume.id,
      fullName: this.userName(),
      companyName: this.aiForm.companyName,
      jobTitle: this.aiForm.targetRole,
      resumeHighlights: this.resumeText()
    }).subscribe({
      next: (result) => this.storeAiResult(result, 'Cover letter generated.', 'AI_COVER_LETTER_GENERATED', 'Cover letter generated', `A cover letter was generated for ${this.aiForm.companyName}.`, resume.id),
      error: (err) => this.handleError(err, 'Cover letter failed.')
    });
  }

  checkAts(): void {
    const resume = this.requireResume();
    if (!resume) {
      return;
    }
    this.aiApi.checkAts({
      userId: this.userId(),
      resumeId: resume.id,
      resumeText: this.resumeText(),
      jobDescription: this.aiForm.jobDescription
    }).subscribe({
      next: (report) => {
        this.atsReport.set(report);
        this.notice.set('ATS report ready.');
        this.createActivityNotification(
          'ATS_REPORT_READY',
          'ATS report ready',
          `Your ATS score is ${report.atsScore} for "${resume.title}".`,
          resume.id,
          'ATS_REPORT'
        );
      },
      error: (err) => this.handleError(err, 'ATS check failed.')
    });
  }

  suggestSkills(): void {
    const resume = this.requireResume();
    if (!resume) {
      return;
    }
    this.aiApi.suggestSkills({
      userId: this.userId(),
      resumeId: resume.id,
      resumeText: this.resumeText(),
      jobDescription: this.aiForm.jobDescription,
      currentSkills: this.aiForm.currentSkills.split(',').map((skill) => skill.trim()).filter(Boolean)
    }).subscribe({
      next: (result) => this.storeAiResult(result, 'Skill suggestions ready.', 'AI_SKILLS_SUGGESTED', 'Skill suggestions ready', `Skill suggestions were generated for "${resume.title}".`, resume.id),
      error: (err) => this.handleError(err, 'Skill suggestion failed.')
    });
  }

  tailorResume(): void {
    const resume = this.requireResume();
    if (!resume) {
      return;
    }
    this.aiApi.tailorResume({
      userId: this.userId(),
      resumeId: resume.id,
      resumeJson: JSON.stringify({ resume, sections: this.sections() }),
      jobDescription: this.aiForm.jobDescription
    }).subscribe({
      next: (result) => this.storeAiResult(result, 'Tailored resume guidance ready.', 'AI_RESUME_TAILORED', 'Tailored guidance ready', `Tailoring guidance was generated for "${resume.title}".`, resume.id),
      error: (err) => this.handleError(err, 'Resume tailoring failed.')
    });
  }

  translateResume(): void {
    const resume = this.requireResume();
    if (!resume) {
      return;
    }
    this.aiApi.translateResume({
      userId: this.userId(),
      resumeId: resume.id,
      text: this.resumeText(),
      targetLanguage: this.aiForm.targetLanguage
    }).subscribe({
      next: (result) => this.storeAiResult(result, 'Translation generated.', 'AI_TRANSLATION_GENERATED', 'Translation generated', `"${resume.title}" was translated to ${this.aiForm.targetLanguage}.`, resume.id),
      error: (err) => this.handleError(err, 'Translation failed.')
    });
  }

  loadAiHistory(): void {
    this.aiApi.getAiHistory(this.userId(), this.selectedResume()?.id).subscribe({
      next: (history) => this.aiHistory.set(history),
      error: (err) => this.handleError(err, 'Could not load AI history.')
    });
  }

  loadQuota(): void {
    if (!this.userId()) {
      return;
    }
    this.aiApi.getQuota(this.userId()).subscribe({
      next: (quota) => this.quota.set(quota),
      error: () => this.quota.set(null)
    });
  }

  analyzeJob(): void {
    const resume = this.requireResume();
    if (!resume) {
      return;
    }
    this.jobsApi.analyzeJob({
      ...this.jobForm,
      userId: this.userId(),
      resumeId: resume.id,
      resumeContent: this.resumeText()
    }).subscribe({
      next: (match) => {
        this.jobMatches.set([match, ...this.jobMatches()]);
        this.notice.set('Job match analyzed.');
        this.createActivityNotification(
          'JOB_MATCH_ANALYZED',
          'Job match analyzed',
          `${match.jobTitle} matched your resume at ${match.matchScore}%.`,
          match.matchId,
          'JOB_MATCH'
        );
      },
      error: (err) => this.handleError(err, 'Job match failed.')
    });
  }

  fetchJobs(source: 'linkedin' | 'naukri'): void {
    this.jobsApi.fetchJobs(source, this.jobForm.keywords, this.jobForm.location).subscribe({
      next: (jobs) => {
        this.jobListings.set(jobs);
        this.notice.set(`${source} jobs loaded.`);
        this.createActivityNotification(
          'JOBS_FETCHED',
          'Jobs loaded',
          `${jobs.length} ${source} job listings were loaded.`,
          this.userId(),
          'JOB_SEARCH'
        );
      },
      error: (err) => this.handleError(err, 'Could not fetch jobs.')
    });
  }

  useListing(job: JobListingResponse): void {
    this.jobForm.jobTitle = job.title;
    this.jobForm.location = job.location;
    this.jobForm.source = job.source;
    this.jobForm.jobDescription = `${job.title} at ${job.company}. Source: ${job.url}`;
  }

  bookmarkMatch(match: JobMatchResponse): void {
    this.jobsApi.bookmarkMatch(match.matchId).subscribe({
      next: (updated) => {
        this.jobMatches.set(this.jobMatches().map((item) => item.matchId === updated.matchId ? updated : item));
        this.notice.set(updated.bookmarked ? 'Match bookmarked.' : 'Bookmark removed.');
        this.createActivityNotification(
          updated.bookmarked ? 'JOB_MATCH_BOOKMARKED' : 'JOB_MATCH_UNBOOKMARKED',
          updated.bookmarked ? 'Match bookmarked' : 'Bookmark removed',
          `${updated.jobTitle} was ${updated.bookmarked ? 'bookmarked' : 'removed from bookmarks'}.`,
          updated.matchId,
          'JOB_MATCH'
        );
      },
      error: (err) => this.handleError(err, 'Could not update bookmark.')
    });
  }

  getTailoring(): void {
    const resume = this.requireResume();
    if (!resume) {
      return;
    }
    this.jobsApi.getTailoringRecommendations(this.jobForm.jobTitle, this.jobForm.jobDescription, this.resumeText()).subscribe({
      next: (result) => {
        this.tailoring.set(result);
        this.notice.set('Tailoring recommendations ready.');
        this.createActivityNotification(
          'JOB_TAILORING_READY',
          'Tailoring recommendations ready',
          `Recommendations were generated for ${result.jobTitle}.`,
          this.userId(),
          'JOB_TAILORING'
        );
      },
      error: (err) => this.handleError(err, 'Could not get recommendations.')
    });
  }

  loadJobMatches(): void {
    if (!this.userId()) {
      return;
    }
    this.jobsApi.getJobMatches(this.userId()).subscribe({
      next: (matches) => this.jobMatches.set(matches),
      error: (err) => this.handleError(err, 'Could not load job matches.')
    });
  }

  submitExport(): void {
    const resume = this.requireResume();
    if (!resume) {
      return;
    }

    this.clearMessages();
    this.loading.set(true);
    this.resumesApi.getSections(resume.id).subscribe({
      next: (sections) => {
        const sortedSections = sections.sort((a, b) => a.displayOrder - b.displayOrder);
        this.sections.set(sortedSections);
        const payload = {
          resumeId: resume.id,
          format: this.exportForm.format,
          templateId: this.exportForm.templateId || undefined,
          customizations: JSON.stringify({
            theme: 'professional',
            resume,
            sections: sortedSections
          })
        };
        this.exportsApi.submitExport(payload).subscribe({
          next: (result) => {
            this.exportResult.set(result);
            this.notice.set('Export job submitted. Wait until it shows COMPLETED, then download the newest export.');
            this.createActivityNotification(
              'EXPORT_SUBMITTED',
              'Export submitted',
              `${result.format} export was submitted for "${resume.title}".`,
              result.id,
              'EXPORT'
            );
            window.setTimeout(() => this.loadExports(), 2500);
          },
          error: (err) => this.handleError(err, 'Export failed.'),
          complete: () => this.loading.set(false)
        });
      },
      error: (err) => {
        this.loading.set(false);
        this.handleError(err, 'Could not load resume sections for export.');
      }
    });
  }

  loadExports(): void {
    this.exportsApi.getUserExports().subscribe({
      next: (exports) => this.exports.set(
        exports.sort((a, b) => new Date(b.requestedAt).getTime() - new Date(a.requestedAt).getTime())
      ),
      error: (err) => this.handleError(err, 'Could not load exports.')
    });
  }

  refreshExport(jobId: string): void {
    this.exportsApi.getExportStatus(jobId).subscribe({
      next: (result) => {
        this.exportResult.set(result);
        this.exports.set(this.exports().map((item) => item.jobId === jobId ? result : item));
        this.createActivityNotification(
          result.status === 'COMPLETED' ? 'EXPORT_READY' : 'EXPORT_STATUS_UPDATED',
          result.status === 'COMPLETED' ? 'Export ready' : 'Export status updated',
          `Export ${jobId} is ${result.status}.`,
          result.id,
          'EXPORT'
        );
      },
      error: (err) => this.handleError(err, 'Could not refresh export.')
    });
  }

  downloadExport(jobId: string): void {
    this.exportsApi.downloadExport(jobId).subscribe({
      next: (result) => {
        this.exportResult.set(result);
        if (result.status !== 'COMPLETED') {
          this.error.set(`Export is not ready yet. Current status: ${result.status}.`);
          return;
        }
        this.downloadExportBlob(jobId, result.format || 'PDF');
      },
      error: (err) => this.handleError(err, 'Could not download export.')
    });
  }

  private downloadExportBlob(jobId: string, format: string): void {
    this.exportsApi.downloadExportFile(jobId).subscribe({
      next: (blob) => {
        const extension = format.toLowerCase();
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = `resume.${extension}`;
        anchor.click();
        URL.revokeObjectURL(url);
        this.notice.set('Download started.');
        this.createActivityNotification(
          'EXPORT_DOWNLOADED',
          'Export downloaded',
          `Your ${format} export download has started.`,
          this.exportResult()?.id ?? this.userId(),
          'EXPORT'
        );
      },
      error: (err) => this.handleError(err, 'Could not download export file.')
    });
  }

  switchView(view: ViewMode): void {
    this.view.set(view);
    if (view === 'jobs') {
      this.loadJobMatches();
    }
    if (view === 'templates') {
      this.loadTemplates();
    }
    if (view === 'ai') {
      this.loadQuota();
      this.loadAiHistory();
    }
    if (view === 'exports') {
      this.loadExports();
    }
    if (view === 'account') {
      this.loadProfile();
      this.loadNotifications();
      this.loadQuota();
      this.loadExports();
    }
    if (view === 'admin') {
      this.loadAdminStats();
    }
  }

  loadProfile(): void {
    this.auth.profile().subscribe({
      next: (profile) => {
        this.profile.set(profile);
        this.profileForm.fullName = profile.fullName;
        this.profileForm.phone = profile.phone ?? '';
        this.profileForm.subscriptionPlan = profile.subscriptionPlan ?? 'FREE';
      },
      error: () => this.profile.set(null)
    });
  }

  saveProfile(): void {
    this.auth.updateProfile({ fullName: this.profileForm.fullName, phone: this.profileForm.phone }).subscribe({
      next: (profile) => {
        this.profile.set(profile);
        this.userName.set(profile.fullName);
        localStorage.setItem('resumeai_user_name', profile.fullName);
        this.notice.set('Profile updated.');
        this.createActivityNotification(
          'PROFILE_UPDATED',
          'Profile updated',
          'Your profile details were updated.',
          profile.userId,
          'PROFILE'
        );
      },
      error: (err) => this.handleError(err, 'Could not update profile.')
    });
  }

  saveSubscription(): void {
    this.auth.updateSubscription(this.profileForm.subscriptionPlan).subscribe({
      next: (profile) => {
        this.profile.set(profile);
        this.notice.set('Subscription updated.');
        this.createActivityNotification(
          'PLAN_CHANGE',
          'Subscription updated',
          `Your subscription is now ${profile.subscriptionPlan}.`,
          profile.userId,
          'PROFILE'
        );
      },
      error: (err) => this.handleError(err, 'Could not update subscription.')
    });
  }

  savePassword(): void {
    this.auth.changePassword({
      currentPassword: this.profileForm.currentPassword,
      newPassword: this.profileForm.newPassword
    }).subscribe({
      next: () => {
        this.profileForm.currentPassword = '';
        this.profileForm.newPassword = '';
        this.notice.set('Password changed.');
        this.createActivityNotification(
          'PASSWORD_CHANGED',
          'Password changed',
          'Your account password was changed.',
          this.userId(),
          'PROFILE'
        );
      },
      error: (err) => this.handleError(err, 'Could not change password.')
    });
  }

  loadNotifications(): void {
    if (!this.userId()) {
      return;
    }
    this.notificationsApi.getNotifications(this.userId()).subscribe({
      next: (response) => this.notifications.set(response),
      error: () => this.notifications.set(null)
    });
    this.notificationsApi.getUnreadNotifications(this.userId()).subscribe({
      next: (response) => this.unreadCount.set(Number(response.data ?? 0)),
      error: () => this.unreadCount.set(0)
    });
  }

  markAllNotificationsRead(): void {
    this.notificationsApi.markAllNotificationsRead(this.userId()).subscribe({
      next: () => {
        this.notice.set('Notifications marked read.');
        this.loadNotifications();
      },
      error: (err) => this.handleError(err, 'Could not update notifications.')
    });
  }

  loadAdminStats(): void {
    if (!this.isAdmin()) {
      return;
    }
    this.adminApi.getAdminStats().subscribe({
      next: (stats) => this.adminStats.set(stats),
      error: (err) => this.handleError(err, 'Could not load admin stats.')
    });
  }

  notificationItems(): Array<{ notificationId: number; title: string; message: string; isRead: boolean; createdAt: string }> {
    const data = this.notifications()?.data;
    return Array.isArray(data) ? data as Array<{ notificationId: number; title: string; message: string; isRead: boolean; createdAt: string }> : [];
  }

  private storeAiResult(
    result: AiRequestResponse,
    message: string,
    notificationType?: string,
    notificationTitle?: string,
    notificationMessage?: string,
    relatedId?: number
  ): void {
    this.aiResult.set(result);
    this.aiHistory.set([result, ...this.aiHistory()]);
    this.notice.set(message);
    if (notificationType && notificationTitle && notificationMessage) {
      this.createActivityNotification(notificationType, notificationTitle, notificationMessage, relatedId ?? result.resumeId, 'AI_REQUEST');
    }
    this.loadQuota();
  }

  private createActivityNotification(type: string, title: string, message: string, relatedId: number, relatedType: string): void {
    const recipientId = this.userId();
    if (!recipientId) {
      return;
    }

    this.notificationsApi.sendNotification({
      recipientId,
      type,
      title,
      message,
      channel: 'APP',
      relatedId,
      relatedType
    }).subscribe({
      next: () => this.loadNotifications(),
      error: () => undefined
    });
  }

  private requireResume(): ResumeResponse | null {
    const resume = this.selectedResume();
    if (!resume) {
      this.error.set('Create or select a resume first.');
      return null;
    }
    return resume;
  }

  private handleError(err: unknown, fallback: string): void {
    this.loading.set(false);
    const message = this.extractError(err) || fallback;
    this.error.set(message);
  }

  private extractError(err: unknown): string {
    if (typeof err === 'object' && err && 'error' in err) {
      const body = (err as { error?: { message?: string; error?: string } }).error;
      return body?.message ?? body?.error ?? '';
    }
    return '';
  }

  private clearMessages(): void {
    this.notice.set('');
    this.error.set('');
  }

  private storeAuthSession(response: { token: string; userId: number; fullName: string; role: string }): void {
    localStorage.setItem('resumeai_token', response.token);
    localStorage.setItem('resumeai_user_id', String(response.userId));
    localStorage.setItem('resumeai_user_name', response.fullName);
    localStorage.setItem('resumeai_role', response.role);
    this.token.set(response.token);
    this.userId.set(response.userId);
    this.userName.set(response.fullName);
    this.role.set(response.role);
  }

  private applyTheme(theme: ThemeMode): void {
    document.documentElement.dataset['theme'] = theme;
    document.documentElement.style.colorScheme = theme;
  }
}

