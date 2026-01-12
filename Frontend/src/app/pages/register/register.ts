import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="auth-container">
      <div class="glass-card register-card">
        <h2>Rejoindre MedInsight</h2>
        <p>Choisissez votre profil pour continuer</p>
        
        <div class="role-selector">
          <div [class.active]="role === 'patient'" (click)="role = 'patient'">Patient</div>
          <div [class.active]="role === 'medecin'" (click)="role = 'medecin'">Médecin</div>
        </div>

        <form (submit)="onSubmit($event)" class="modern-form">
          <div class="form-row">
            <div class="form-group">
              <label>Nom</label>
              <input [(ngModel)]="userData.nom" name="nom" required placeholder="Ex: Ben Ali">
            </div>
            <div class="form-group">
              <label>Prénom</label>
              <input [(ngModel)]="userData.prenom" name="prenom" required placeholder="Ex: Mohamed">
            </div>
          </div>

          <div class="form-group">
            <label>Email</label>
            <input type="email" [(ngModel)]="userData.email" name="email" required placeholder="mohamed.benali@email.tn">
          </div>

          <div class="form-group">
            <label>Mot de passe</label>
            <input type="password" [(ngModel)]="userData.password" name="password" required placeholder="••••••••">
          </div>

          <!-- Fields specific to Patient -->
          <div *ngIf="role === 'patient'">
            <div class="form-row">
              <div class="form-group">
                <label>Date de Naissance</label>
                <input type="date" [(ngModel)]="userData.dateNaissance" name="dateNaissance" required>
              </div>
              <div class="form-group">
                <label>Téléphone</label>
                <input [(ngModel)]="userData.telephone" name="telephone" required placeholder="+216 ...">
              </div>
            </div>
            <div class="form-group">
              <label>Adresse</label>
              <input [(ngModel)]="userData.adresse" name="adresse" required placeholder="Votre ville/adresse">
            </div>
          </div>

          <!-- Fields specific to Medecin -->
          <div *ngIf="role === 'medecin'">
            <div class="form-row">
              <div class="form-group">
                <label>Spécialité</label>
                <input [(ngModel)]="userData.specialite" name="specialite" required placeholder="Ex: Cardiologie">
              </div>
              <div class="form-group">
                <label>Grade</label>
                <select [(ngModel)]="userData.grade" name="grade" required>
                  <option value="Interne">Interne</option>
                  <option value="Résident">Résident</option>
                  <option value="Assistant">Assistant</option>
                  <option value="Professeur">Professeur Agégé</option>
                </select>
              </div>
            </div>
          </div>

          <button type="submit" class="btn btn-primary full-width" [disabled]="loading">
             {{ loading ? 'Inscription en cours...' : 'Créer mon compte' }}
          </button>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .register-card { max-width: 600px; width: 100%; padding: 3rem 2.5rem; }
    .role-selector {
      display: flex; gap: 1rem; margin-bottom: 2rem;
      background: rgba(15, 118, 110, 0.05); padding: 5px; border-radius: 999px;
    }
    .role-selector div {
      flex: 1; text-align: center; padding: 0.75rem; cursor: pointer;
      border-radius: 999px; font-weight: 600; color: var(--text-muted);
      transition: all 0.2s ease;
    }
    .role-selector div.active {
      background: var(--primary); color: white; box-shadow: var(--shadow-sm);
    }
    .modern-form { display: flex; flex-direction: column; gap: 1.25rem; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
    .form-group { display: flex; flex-direction: column; gap: 0.5rem; }
    label { font-size: 0.875rem; font-weight: 600; color: var(--text-main); }
    input, select {
      padding: 0.875rem 1rem; border-radius: 12px; border: 1px solid #e2e8f0;
      background: white; font-family: inherit; font-size: 1rem; outline: none; transition: all 0.2s;
    }
    input:focus, select:focus { border-color: var(--primary); box-shadow: 0 0 0 4px rgba(15, 118, 110, 0.1); }
    .full-width { margin-top: 1.5rem; width: 100%; height: 52px; font-size: 1.1rem; }
  `]
})
export class Register {
  role: 'patient' | 'medecin' = 'patient';
  userData: any = {
    nom: '', prenom: '', email: '', password: '',
    dateNaissance: '', telephone: '', adresse: '', specialite: '', grade: 'Interne'
  };
  loading = false;

  constructor(private http: HttpClient, private router: Router) { }

  onSubmit(event: Event) {
    event.preventDefault();
    this.loading = true;
    const endpoint = this.role === 'patient' ? '/auth/register/patient' : '/auth/register/medecin';

    this.http.post(environment.apiBaseUrl + endpoint, this.userData).subscribe({
      next: () => {
        this.loading = false;
        alert('Inscription réussie ! Vous pouvez maintenant vous connecter.');
        this.router.navigate(['/login']);
      },
      error: (err) => {
        this.loading = false;
        console.error(err);
        alert("Erreur lors de l'inscription. Vérifiez vos informations.");
      }
    });
  }
}
