import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AppStateService } from '../../services/app-state.service';

@Component({
  selector: 'app-auth-page',
  imports: [CommonModule, FormsModule],
  templateUrl: './auth-page.component.html',
  styleUrls: ['./auth-page.component.css']
})
export class AuthPageComponent {
  showPassword = false;

  constructor(
    public readonly state: AppStateService,
    private readonly route: ActivatedRoute,
    private readonly router: Router
  ) {
    const params = this.route.snapshot.queryParamMap;
    const token = params.get('token');
    const userId = Number(params.get('userId') ?? 0);
    const email = params.get('email') ?? '';
    const fullName = params.get('fullName') ?? '';
    const role = params.get('role') ?? '';

    if (token && userId && email && fullName && role) {
      this.state.completeOAuthLogin({ token, userId, email, fullName, role });
      this.router.navigateByUrl('/dashboard');
    }

    if (params.get('oauthError')) {
      this.state.error.set('Google sign-in failed. Please try again.');
    }
  }

  switchMode(mode: 'login' | 'register'): void {
    this.state.authMode = mode;
    this.state.resetRegistrationVerification();
    this.showPassword = false;
  }

  submitAuth(): void {
    this.state.submitAuth();
    setTimeout(() => {
      if (this.state.isLoggedIn()) {
        this.router.navigateByUrl('/dashboard');
      }
    }, 800);
  }

  signInWithGoogle(): void {
    this.state.startGoogleLogin();
  }

  resendOtp(): void {
    this.state.resendRegistrationOtp();
  }
}
