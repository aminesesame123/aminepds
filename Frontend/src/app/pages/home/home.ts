import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, CommonModule],
  template: `
    <div class="home-container">
      <!-- Hero Section -->
      <section class="hero-section">
        <div class="hero-content">
          <span class="badge">Bienvenue sur MedInsight</span>
          <h1>Votre santé, magnifiée par l'<span>Intelligence</span>.</h1>
          <p>
            Plateforme de santé de nouvelle génération conçue spécifiquement pour le contexte tunisien. 
            Prenez rendez-vous, accédez à vos dossiers médicaux et bénéficiez de diagnostics avancés.
          </p>
          <div class="cta-group">
            <button class="btn btn-primary btn-lg" routerLink="/register">Commencer Maintenant</button>
            <button class="btn btn-outline btn-lg">En savoir plus</button>
          </div>
        </div>
        <div class="hero-image">
          <div class="image-wrapper">
            <div class="pulse-ring"></div>
            <img src="assets/images/hero.png" alt="Health Tech" class="hero-img-main">
          </div>
        </div>
      </section>

      <!-- Stats/Features -->
      <section class="features-grid">
        <div class="feature-card glass-card">
          <div class="icon">📅</div>
          <h3>Rendez-vous Rapides</h3>
          <p>Trouvez un médecin disponible près de chez vous en quelques clics.</p>
        </div>
        <div class="feature-card glass-card">
          <div class="icon">📁</div>
          <h3>Dossier Digital</h3>
          <p>Vos antécédents médicaux sécurisés et accessibles 24/7 partout en Tunisie.</p>
        </div>
        <div class="feature-card glass-card">
          <div class="icon">🧠</div>
          <h3>IA Prédictive</h3>
          <p>Analyse de risques assistée par notre modèle IA propriétaire.</p>
        </div>
      </section>
    </div>
  `,
  styles: [`
    .home-container {
      padding: 120px 2rem 4rem;
      max-width: 1200px;
      margin: 0 auto;
    }

    .hero-section {
      display: grid;
      grid-template-columns: 1.2fr 1fr;
      gap: 4rem;
      align-items: center;
      margin-bottom: 6rem;
    }

    .badge {
      display: inline-block;
      padding: 0.5rem 1rem;
      background: rgba(15, 118, 110, 0.1);
      color: var(--primary);
      border-radius: 999px;
      font-weight: 600;
      font-size: 0.875rem;
      margin-bottom: 1.5rem;
      border: 1px solid rgba(15, 118, 110, 0.2);
    }

    h1 {
      font-size: 4rem;
      line-height: 1.1;
      margin-bottom: 1.5rem;
      color: var(--text-main);
    }

    h1 span {
      background: linear-gradient(to right, var(--primary), var(--secondary));
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }

    p {
      font-size: 1.25rem;
      color: var(--text-muted);
      margin-bottom: 2.5rem;
    }

    .cta-group {
      display: flex;
      gap: 1rem;
    }

    .btn-lg {
      padding: 1rem 2rem;
      font-size: 1.125rem;
    }

    .btn-outline {
      background: transparent;
      border: 1px solid var(--primary);
      color: var(--primary);
    }

    .btn-outline:hover {
      background: rgba(15, 118, 110, 0.05);
    }

    .hero-image {
      position: relative;
      display: flex;
      justify-content: center;
      align-items: center;
    }

    .image-wrapper {
        position: relative;
        z-index: 2;
        width: 100%;
        max-width: 500px;
    }

    .hero-img-main {
        width: 100%;
        height: auto;
        border-radius: var(--radius);
        box-shadow: var(--shadow-md);
        backdrop-filter: blur(5px);
        mask-image: linear-gradient(to bottom, black 80%, transparent 100%);
    }

    .pulse-ring {
      position: absolute;
      width: 400px;
      height: 400px;
      border: 2px solid var(--primary-light);
      border-radius: 50%;
      opacity: 0.2;
      animation: pulse 4s infinite ease-out;
    }

    .delay-1 {
      animation-delay: 2s;
    }

    @keyframes pulse {
      0% { transform: scale(0.5); opacity: 0.5; }
      100% { transform: scale(1.5); opacity: 0; }
    }

    .features-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 2rem;
    }

    .feature-card {
      transition: all 0.3s ease;
    }

    .feature-card:hover {
      transform: translateY(-10px);
      border-color: var(--primary-light);
    }

    .feature-card .icon {
      font-size: 2.5rem;
      margin-bottom: 1.5rem;
    }

    @media (max-width: 900px) {
      .hero-section {
        grid-template-columns: 1fr;
        text-align: center;
      }
      .cta-group {
        justify-content: center;
      }
      h1 { font-size: 3rem; }
    }
  `]
})
export class Home { }
