import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { provideHttpClient, withInterceptors } from '@angular/common/http';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { HeaderComponent } from './components/header/header.component';
import { AdminPageComponent } from './pages/admin/admin-page.component';
import { AiContentPageComponent } from './pages/ai-content/ai-content-page.component';
import { AuthPageComponent } from './pages/auth/auth-page.component';
import { DashboardPageComponent } from './pages/dashboard/dashboard-page.component';
import { ExportsPageComponent } from './pages/exports/exports-page.component';
import { JobMatchPageComponent } from './pages/job-match/job-match-page.component';
import { AccountPageComponent } from './pages/account/account-page.component';
import { ResumeBuilderPageComponent } from './pages/resume-builder/resume-builder-page.component';
import { TemplatesPageComponent } from './pages/templates/templates-page.component';
import { authInterceptor } from './auth.interceptor';

@NgModule({
  declarations: [],
  imports: [
    BrowserModule,
    FormsModule,
    ReactiveFormsModule,
    AppRoutingModule,
    AppComponent,
    HeaderComponent,
    AdminPageComponent,
    AiContentPageComponent,
    AuthPageComponent,
    DashboardPageComponent,
    ExportsPageComponent,
    JobMatchPageComponent,
    AccountPageComponent,
    ResumeBuilderPageComponent,
    TemplatesPageComponent
  ],
  providers: [
    provideHttpClient(withInterceptors([authInterceptor]))
  ],
  bootstrap: [AppComponent]
})
export class AppModule {}
