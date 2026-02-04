import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { environment } from '../../../environments/environment';
import { KeycloakService } from 'keycloak-angular';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="auth-container">
      <div class="glass-card login-card">
        <div class="auth-header">
          <div class="logo-icon">M</div>
          <h2>Connexion</h2>
          <p>Accédez à votre espace MedInsight</p>
        </div>

        <form (submit)="onLogin($event)" class="modern-form">
          <div class="form-group">
            <label>Adresse Email</label>
            <input type="email" [(ngModel)]="credentials.email" name="email" required placeholder="nom@exemple.tn">
          </div>

          <div class="form-group">
            <label>Mot de passe</label>
            <input type="password" [(ngModel)]="credentials.password" name="password" required placeholder="••••••••">
          </div>

          <div class="forgot-password">
             <a href="#">Mot de passe oublié ?</a>
          </div>

          <button type="submit" class="btn btn-primary full-width" [disabled]="loading">
            {{ loading ? 'Chargement...' : 'Se connecter' }}
          </button>
        </form>

        <div class="auth-footer">
          <span>Pas encore de compte ?</span>
          <a routerLink="/register">Inscrivez-vous ici</a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-card {
      width: 100%;
      max-width: 420px;
      padding: 3rem 2.5rem;
    }
    .auth-header {
      text-align: center;
      margin-bottom: 2.5rem;
    }
    .logo-icon {
      width: 50px;
      height: 50px;
      background: linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%);
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 12px;
      font-weight: 700;
      font-size: 1.5rem;
      margin: 0 auto 1.5rem;
    }
    h2 { margin-bottom: 0.5rem; font-size: 1.75rem; }
    p { color: var(--text-muted); }
    
    .modern-form { display: flex; flex-direction: column; gap: 1.5rem; }
    .form-group { display: flex; flex-direction: column; gap: 0.5rem; }
    label { font-size: 0.875rem; font-weight: 600; color: var(--text-main); }
    input {
      padding: 0.875rem 1rem;
      border-radius: 12px;
      border: 1px solid #e2e8f0;
      background: white;
      font-family: inherit;
      font-size: 1rem;
      transition: all 0.2s;
    }
    input:focus {
      border-color: var(--primary);
      box-shadow: 0 0 0 4px rgba(15, 118, 110, 0.1);
      outline: none;
    }
    .forgot-password { text-align: right; }
    .forgot-password a { font-size: 0.875rem; color: var(--primary); text-decoration: none; font-weight: 500; }
    
    .full-width { width: 100%; height: 52px; font-size: 1rem; }
    
    .auth-footer {
      text-align: center;
      margin-top: 2rem;
      font-size: 0.875rem;
      color: var(--text-muted);
    }
    .auth-footer a { color: var(--primary); font-weight: 600; text-decoration: none; margin-left: 0.5rem; }
  `]
})
export class Login {
  credentials = { email: '', password: '' };
  loading = false;

  constructor(
    private http: HttpClient,
    private router: Router,
    private keycloak: KeycloakService
  ) { }

  onLogin(event: Event) {
    event.preventDefault();
    this.loading = true;

    this.http.post<any>(environment.apiBaseUrl + '/auth/login', this.credentials).subscribe({
      next: (response) => {
        localStorage.setItem('access_token', response.access_token);
        localStorage.setItem('refresh_token', response.refresh_token);

        // Decode roles to redirect accordingly
        const payload = this.decodeToken(response.access_token);
        const roles = payload.realm_access?.roles || [];

        let targetUrl = '/dashboard';
        if (roles.includes('ADMIN')) targetUrl = '/admin/dashboard';
        else if (roles.includes('DOCTOR')) targetUrl = '/doctor/dashboard';
        else if (roles.includes('PATIENT')) targetUrl = '/patient/dashboard';

        window.location.href = targetUrl;
      },
      error: (err) => {
        this.loading = false;
        alert("Email ou mot de passe incorrect.");
      }
    });
  }

  private decodeToken(token: string): any {
    try {
      return JSON.parse(atob(token.split('.')[1]));
    } catch (e) {
      return {};
    }
  }
}
