import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AdminPageComponent } from './pages/admin/admin-page.component';
import { AiContentPageComponent } from './pages/ai-content/ai-content-page.component';
import { AuthPageComponent } from './pages/auth/auth-page.component';
import { DashboardPageComponent } from './pages/dashboard/dashboard-page.component';
import { ExportsPageComponent } from './pages/exports/exports-page.component';
import { JobMatchPageComponent } from './pages/job-match/job-match-page.component';
import { AccountPageComponent } from './pages/account/account-page.component';
import { ResumeBuilderPageComponent } from './pages/resume-builder/resume-builder-page.component';
import { TemplatesPageComponent } from './pages/templates/templates-page.component';

export const routes: Routes = [
  { path: 'auth', component: AuthPageComponent },
  { path: 'dashboard', component: DashboardPageComponent },
  { path: 'builder', component: ResumeBuilderPageComponent },
  { path: 'ai', component: AiContentPageComponent },
  { path: 'jobs', component: JobMatchPageComponent },
  { path: 'templates', component: TemplatesPageComponent },
  { path: 'exports', component: ExportsPageComponent },
  { path: 'account', component: AccountPageComponent },
  { path: 'admin', component: AdminPageComponent },
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  { path: '**', redirectTo: 'dashboard' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}
