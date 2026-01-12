import { Component, OnInit } from '@angular/core';
import { KeycloakService } from 'keycloak-angular';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="dashboard-container">
      <header class="dashboard-header">
        <h1>Tableau de Bord</h1>
        <div class="user-badge glass-card">
          <span class="role-chip">{{ userRole }}</span>
          <span>Bienvenue, <strong>{{ userName }}</strong></span>
        </div>
      </header>

      <div class="stats-overview">
         <div class="stat-card glass-card">
            <span class="stat-label">Rendez-vous à venir</span>
            <span class="stat-value">3</span>
         </div>
         <div class="stat-card glass-card">
            <span class="stat-label">Documents récents</span>
            <span class="stat-value">12</span>
         </div>
         <div class="stat-card glass-card">
            <span class="stat-label">Notifications</span>
            <span class="stat-value">5</span>
         </div>
      </div>

      <div class="dashboard-grid">
        <section class="main-content glass-card">
          <h3>Activité Récente</h3>
          <ul class="activity-list">
            <li class="activity-item">
              <div class="item-icon">📅</div>
              <div class="item-info">
                <strong>Consultation avec Dr. Mansour</strong>
                <span>Hier à 14:00</span>
              </div>
            </li>
            <li class="activity-item">
              <div class="item-icon">📄</div>
              <div class="item-info">
                <strong>Nouvelle ordonnance ajoutée</strong>
                <span>Il y a 2 jours</span>
              </div>
            </li>
          </ul>
        </section>

        <aside class="side-content">
          <div class="action-card glass-card">
            <h3>Actions Rapides</h3>
            <button class="btn btn-primary full-width">Prendre RDV</button>
            <button class="btn btn-outline full-width">Télécharger mon carnet</button>
          </div>
        </aside>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container { padding: 100px 2rem 4rem; max-width: 1200px; margin: 0 auto; }
    .dashboard-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 3rem; }
    .user-badge { display: flex; align-items: center; gap: 1rem; padding: 0.75rem 1.5rem; border-radius: 999px; }
    .role-chip { background: var(--primary); color: white; padding: 2px 10px; border-radius: 5px; font-size: 0.75rem; font-weight: 700; }
    
    .stats-overview { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1.5rem; margin-bottom: 3rem; }
    .stat-card { text-align: center; padding: 1.5rem; }
    .stat-label { display: block; color: var(--text-muted); font-size: 0.875rem; margin-bottom: 0.5rem; }
    .stat-value { font-size: 2rem; font-weight: 700; color: var(--primary); }

    .dashboard-grid { display: grid; grid-template-columns: 2fr 1fr; gap: 2rem; }
    .activity-list { list-style: none; margin-top: 1.5rem; }
    .activity-item { display: flex; gap: 1rem; padding: 1rem 0; border-bottom: 1px solid rgba(0,0,0,0.05); }
    .item-icon { width: 40px; height: 40px; background: #f1f5f9; display: flex; align-items: center; justify-content: center; border-radius: 10px; font-size: 1.25rem; }
    .item-info { display: flex; flex-direction: column; }
    .item-info span { font-size: 0.875rem; color: var(--text-muted); }

    .action-card h3 { margin-bottom: 1.5rem; }
    .full-width { width: 100%; margin-bottom: 1rem; }
  `]
})
export class Dashboard implements OnInit {
  userName = '';
  userRole = '';

  constructor(private keycloak: KeycloakService) { }

  async ngOnInit() {
    try {
      const profile = await this.keycloak.loadUserProfile();
      this.userName = (profile.firstName || '') + ' ' + (profile.lastName || '');
    } catch (e) {
      console.warn('Dashboard: loadUserProfile failed, trying token fallback');
      const token = localStorage.getItem('access_token') || (await this.keycloak.getToken());
      if (token) {
        try {
          const payload = JSON.parse(atob(token.split('.')[1]));
          this.userName = payload.name || payload.preferred_username || 'Utilisateur';
        } catch (err) {
          this.userName = 'Utilisateur';
        }
      } else {
        this.userName = 'Utilisateur';
      }
    }

    const roles = this.keycloak.getUserRoles();
    this.userRole = roles.includes('ADMIN') ? 'Administrateur' :
      roles.includes('DOCTOR') ? 'Médecin' : 'Patient';
  }
}
