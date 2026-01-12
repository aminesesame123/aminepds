import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { KeycloakService } from 'keycloak-angular';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-appointments',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-container">
      <header class="section-header">
        <h1>Mes Rendez-vous</h1>
        <button class="btn btn-primary" (click)="openBookingModal()">+ Nouveau Rendez-vous</button>
      </header>

      <div class="appointment-grid">
        <div class="appointment-card glass-card" *ngFor="let rdv of appointments">
          <div class="rdv-date">
             <span class="day">{{ rdv.date | date:'dd' }}</span>
             <span class="month">{{ rdv.date | date:'MMM' }}</span>
             <span class="time">{{ rdv.date | date:'HH:mm' }}</span>
          </div>
          <div class="rdv-details">
             <h4>{{ rdv.motif }}</h4>
             <p *ngIf="rdv.patient"><strong>Patient:</strong> {{ rdv.patient.prenom }} {{ rdv.patient.nom }}</p>
             <p *ngIf="!rdv.patient"><strong>Médecin ID:</strong> {{ rdv.medecinId }}</p>
             <p>Statut: <span class="status-badge" [class.pending]="rdv.statut === 'PREVU'">{{ rdv.statut }}</span></p>
          </div>
          <div class="rdv-actions">
             <button class="btn btn-icon">✕</button>
          </div>
        </div>
        
        <div *ngIf="appointments.length === 0" class="empty-state glass-card">
           <p>Vous n'avez pas encore de rendez-vous programmés.</p>
        </div>
      </div>

      <!-- Booking Modal -->
      <div class="modal-backdrop" *ngIf="showModal" (click)="closeModal()">
        <div class="modal-content glass-card" (click)="$event.stopPropagation()">
          <h2>Prendre un Rendez-vous</h2>
          <form (submit)="submitBooking($event)" class="booking-form">
            <div class="form-group">
              <label>Choisir un Médecin</label>
              <select name="medecinId" [(ngModel)]="bookingData.medecinId" required>
                <option value="">Sélectionnez un médecin...</option>
                <option *ngFor="let doc of doctors" [value]="doc.id">
                  Dr. {{ doc.nom }} {{ doc.prenom }} ({{ doc.specialite }})
                </option>
              </select>
            </div>

            <div class="form-group">
              <label>Date et Heure</label>
              <input type="datetime-local" name="date" [(ngModel)]="bookingData.date" required>
            </div>

            <div class="form-group">
              <label>Motif de la visite</label>
              <textarea name="motif" [(ngModel)]="bookingData.motif" placeholder="Ex: Consultation annuelle, Douleur..." required></textarea>
            </div>

            <div class="modal-actions">
              <button type="button" class="btn" (click)="closeModal()">Annuler</button>
              <button type="submit" class="btn btn-primary" [disabled]="loading">
                {{ loading ? 'Envoi...' : 'Confirmer le rendez-vous' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page-container { padding: 100px 2rem 4rem; max-width: 1200px; margin: 0 auto; }
    .section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 3rem; }
    .appointment-grid { display: flex; flex-direction: column; gap: 1.5rem; }
    .appointment-card { display: flex; align-items: center; gap: 2rem; padding: 1.5rem; }
    .rdv-date { display: flex; flex-direction: column; align-items: center; background: var(--bg-main); padding: 0.75rem; border-radius: 12px; min-width: 70px; }
    .rdv-date .day { font-size: 1.5rem; font-weight: 700; color: var(--primary); }
    .rdv-date .month { font-size: 0.75rem; text-transform: uppercase; font-weight: 600; color: var(--text-muted); }
    .rdv-details { flex-grow: 1; }
    .status-badge { background: #dcfce7; color: #166534; padding: 4px 12px; border-radius: 999px; font-size: 0.75rem; font-weight: 600; }
    .status-badge.pending { background: #fef9c3; color: #854d0e; }
    .btn-icon { width: 40px; height: 40px; border-radius: 50%; padding: 0; background: #fee2e2; color: #991b1b; }
    .empty-state { text-align: center; padding: 4rem; color: var(--text-muted); }

    /* Modal Styles */
    .modal-backdrop {
      position: fixed; top: 0; left: 0; width: 100%; height: 100%;
      background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 2000;
    }
    .modal-content { width: 100%; max-width: 500px; padding: 2rem; border-radius: 20px; border: 1px solid rgba(255,255,255,0.2); }
    .booking-form { display: flex; flex-direction: column; gap: 1.25rem; margin-top: 1.5rem; }
    .form-group { display: flex; flex-direction: column; gap: 0.5rem; }
    .form-group label { font-size: 0.9rem; font-weight: 600; color: var(--text-main); }
    .form-group select, .form-group input, .form-group textarea {
      padding: 0.75rem; border-radius: 10px; border: 1px solid #e2e8f0; background: white; font-family: inherit;
    }
    .modal-actions { display: flex; justify-content: flex-end; gap: 1rem; margin-top: 1rem; }
  `]
})
export class Appointments implements OnInit {
  appointments: any[] = [];
  doctors: any[] = [];
  showModal = false;
  loading = false;
  userId: string | null = null;

  bookingData = {
    medecinId: '',
    date: '',
    motif: ''
  };

  constructor(private http: HttpClient, private keycloak: KeycloakService) { }

  async ngOnInit() {
    this.userId = await this.getCurrentUserId();
    this.loadAppointments();
    this.loadDoctors();
  }

  async getCurrentUserId() {
    try {
      if (await this.keycloak.isLoggedIn()) {
        const profile = await this.keycloak.loadUserProfile();
        return profile.id || null;
      }
    } catch (e) {
      console.warn('loadUserProfile failed, trying token fallback', e);
      // Fallback: decode token
      const token = localStorage.getItem('access_token') || (await this.keycloak.getToken());
      if (token) {
        try {
          const payload = JSON.parse(atob(token.split('.')[1]));
          return payload.sub || null; // Keycloak stores user ID in 'sub' claim
        } catch (err) {
          console.error('Failed to decode token', err);
        }
      }
    }
    return null;
  }

  loadAppointments() {
    if (!this.userId) return;

    const isDoctor = this.keycloak.getUserRoles().includes('DOCTOR');
    const endpoint = isDoctor
      ? `${environment.apiBaseUrl}/patients/appointments/doctor/${this.userId}`
      : `${environment.apiBaseUrl}/patients/appointments/patient/user/${this.userId}`;

    this.http.get<any[]>(endpoint).subscribe({
      next: (data) => {
        this.appointments = data;
        console.log('RDV chargés:', data);
      },
      error: (err) => console.error('Erreur chargement RDV:', err)
    });
  }

  loadDoctors() {
    this.http.get<any[]>(`${environment.apiBaseUrl}/auth/doctors`).subscribe({
      next: (data) => this.doctors = data,
      error: (err) => console.error('Erreur chargement médecins:', err)
    });
  }

  openBookingModal() {
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
  }

  submitBooking(event: Event) {
    event.preventDefault();
    if (!this.userId) {
      alert('Veuillez vous connecter pour prendre un rendez-vous.');
      return;
    }

    this.loading = true;
    const payload = {
      patientUserId: this.userId,
      medecinId: this.bookingData.medecinId,
      date: this.bookingData.date + ':00', // Ensure ISO seconds
      motif: this.bookingData.motif
    };

    this.http.post(`${environment.apiBaseUrl}/patients/appointments`, payload).subscribe({
      next: () => {
        this.loading = false;
        this.showModal = false;
        this.loadAppointments();
        this.bookingData = { medecinId: '', date: '', motif: '' };
        alert('Rendez-vous réservé avec succès !');
      },
      error: (err) => {
        this.loading = false;
        console.error('Erreur réservation:', err);
        alert('Échec de la réservation. Veuillez réessayer.');
      }
    });
  }
}
