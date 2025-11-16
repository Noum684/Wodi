import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { ParametresService } from '../services/parameter.service';


@Component({
  selector: 'app-parameter',
  imports: [IonicModule, FormsModule, CommonModule, RouterModule],
  templateUrl: './parameter.component.html',
  styleUrls: ['./parameter.component.scss'],
  standalone: true,
})
export class ParameterComponent  implements OnInit {

  nomPrenom = '';
  num = '';
  solde = 0;
  historique: any[] = [];
  showRecharge = false;
  montant: number = 0;
  typePaiement = 'mobile';

  constructor(private paramService: ParametresService, private router: Router) {}

  ngOnInit() {
    this.nomPrenom =
      (localStorage.getItem('nom') || '') + ' ' + (localStorage.getItem('prenom') || '');
    this.num = localStorage.getItem('num') || '';
    this.loadData();
  }

  async loadData() {
    const userId = localStorage.getItem('userId');
    if (!userId) return;

    this.solde = await this.paramService.getSolde(userId);
    this.historique = await this.paramService.getHistorique(userId);
  }

  openRecharge() {
    this.showRecharge = true;
  }

  closeRecharge() {
    this.showRecharge = false;
  }

  async validerPaiement() {
    if (!this.montant) {
      alert('Veuillez entrer un montant.');
      return;
    }

    try {
      await this.paramService.rechargeCompte(this.montant, this.typePaiement);
      alert('Paiement réussi ! Votre solde sera mis à jour.');
      this.closeRecharge();
      this.loadData();
    } catch (e) {
      alert('Échec du paiement. Réessayez plus tard.');
    }
  }

  convertir() {
    alert('Votre demande de conversion a été soumise avec succès.');
  }

  assistance() {
    alert('Pour toute assistance, contactez-nous au : 77 19 19 92');
  }

  deconnexion() {
    localStorage.clear();
    this.router.navigate(['/login']);
  }

}
