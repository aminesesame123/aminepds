import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { KeycloakService } from 'keycloak-angular';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule],
  template: `
    <nav class="navbar-container">
      <div class="navbar-content glass-card">
        <div class="logo-section" routerLink="/">
          <div class="logo-icon">M</div>
          <span class="logo-text">MedInsight</span>
        </div>
        
        <div class="nav-links">
          <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">Accueil</a>
          <a routerLink="/appointments" routerLinkActive="active">Rendez-vous</a>
          <a routerLink="/dashboard" routerLinkActive="active" *ngIf="isLoggedIn">Mon Espace</a>
        </div>

        <div class="auth-section">
          <button *ngIf="!isLoggedIn" class="btn btn-primary" (click)="login()">Connexion</button>
          <div *ngIf="isLoggedIn" class="user-profile" (click)="logout()">
             <span class="user-name">{{ userName }}</span>
             <div class="logout-icon">⎋</div>
          </div>
        </div>
      </div>
    </nav>
  `,
  styles: [`
    .navbar-container {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      display: flex;
      justify-content: center;
      padding: 1.5rem 1rem;
      z-index: 1000;
    }

    .navbar-content {
      width: 100%;
      max-width: 1200px;
      height: 70px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 2rem;
      border-radius: 999px; /* Pill shape */
      padding: 0 1.5rem;
    }

    .logo-section {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      cursor: pointer;
    }

    .logo-icon {
      width: 40px;
      height: 40px;
      background: linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%);
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 12px;
      font-weight: 700;
      font-size: 1.25rem;
      box-shadow: var(--shadow-md);
    }

    .logo-text {
      font-family: 'Outfit', sans-serif;
      font-weight: 700;
      font-size: 1.5rem;
      color: var(--primary);
      letter-spacing: -0.02em;
    }

    .nav-links {
      display: flex;
      gap: 2rem;
    }

    .nav-links a {
      text-decoration: none;
      color: var(--text-muted);
      font-weight: 500;
      transition: all 0.2s ease;
      position: relative;
    }

    .nav-links a:hover, .nav-links a.active {
      color: var(--primary);
    }

    .nav-links a.active::after {
      content: '';
      position: absolute;
      bottom: -4px;
      left: 0;
      width: 100%;
      height: 2px;
      background: var(--primary);
      border-radius: 2px;
    }

    .auth-section {
      display: flex;
      align-items: center;
    }

    .user-profile {
      display: flex;
      align-items: center;
      gap: 1rem;
      cursor: pointer;
      background: var(--bg-main);
      padding: 0.5rem 1rem;
      border-radius: 999px;
      transition: all 0.2s ease;
    }

    .user-profile:hover {
      background: #e2e8f0;
    }

    .user-name {
      font-weight: 600;
      color: var(--text-main);
    }

    .logout-icon {
      font-size: 1.2rem;
      color: var(--accent);
    }
  `]
})
export class Navbar {
  isLoggedIn = false;
  userName = '';

  constructor(private keycloak: KeycloakService, private router: Router) {
    this.init();
  }

  async init() {
    this.isLoggedIn = await this.keycloak.isLoggedIn();
    if (this.isLoggedIn) {
      try {
        const profile = await this.keycloak.loadUserProfile();
        this.userName = profile.firstName || profile.username || '';
      } catch (e) {
        // Fallback: decode token manually if profiled load fails (common with manual tokens)
        const token = localStorage.getItem('access_token');
        if (token && token.split('.').length === 3) {
          try {
            const payload = JSON.parse(atob(token.split('.')[1]));
            this.userName = payload.preferred_username || payload.name || 'Utilisateur';
          } catch (err) {
            this.userName = 'Utilisateur';
          }
        }
      }
    }
  }

  login() {
    this.router.navigate(['/login']);
  }

  logout() {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    this.keycloak.logout();
  }
}
