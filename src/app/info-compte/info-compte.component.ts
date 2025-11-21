import { Component } from '@angular/core';
import { InfoCompteService } from '../services/info-compte.service';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-info-compte',
  templateUrl: './info-compte.component.html',
  styleUrls: ['./info-compte.component.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class InfoCompteComponent {

  nom = '';
  prenom = '';
  message = '';
  loading = false;

  constructor(private infoService: InfoCompteService) {}

  submit() {
    if (!this.nom.trim() || !this.prenom.trim()) {
      this.message = 'Veuillez entrer votre nom et prénom.';
      return;
    }

    this.loading = true;
    this.message = '';

    const payload = {
      nom: this.nom,
      prenom: this.prenom,
      userId: localStorage.getItem('userId')
    };

    this.infoService.updateInfo(payload).subscribe({
      next: (res: any) => {
        this.loading = false;

        if (res.success) {
          localStorage.setItem('nom', this.nom);
          localStorage.setItem('prenom', this.prenom);
          localStorage.setItem('first_course', 'oui');

          window.location.href = '/map';
        } else {
          this.message = 'Erreur : ' + (res.error || 'Veuillez réessayer');
        }
      },
      error: () => {
        this.loading = false;
        this.message = 'Une erreur est survenue. Veuillez réessayer plus tard.';
      }
    });
  }
}
