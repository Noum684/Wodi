import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class PaiementService {

  private API = environment.apiUrl;

  constructor(private http: HttpClient) { }

  /** -----------------------------
   *  Demande une nouvelle course
   * ------------------------------ */
  async demandeCourse(data: any): Promise<any> {
    try {
      const res = await firstValueFrom(
        this.http.post(`${this.API}/demandeCourse.php`, data)
      );
      return res;
    } catch (err) {
      console.error('Erreur demandeCourse:', err);
      throw new Error('Impossible de demander une course. Réessayez.');
    }
  }

  /** -----------------------------
   *  Vérifie l’état d’une course
   * ------------------------------ */
  async getStateCourse(idUser: string): Promise<any> {
    try {
      const res = await firstValueFrom(
        this.http.post<any>(`${this.API}/stateCourse.php`, { idUser })
      );
      return res;
    } catch (err) {
      console.error('Erreur getStateCourse:', err);
      throw new Error('Impossible de récupérer l’état de la course.');
    }
  }

  /** -----------------------------
   *  Vérifie un paiement mobile (OM, Wave…)
   * ------------------------------ */
  async checkMobile(code: string): Promise<string> {
    try {
      const res = await firstValueFrom(
        this.http.post(`${this.API}/mobileCheck.php`, { code }, { responseType: 'text' })
      );
      return res;
    } catch (err) {
      console.error('Erreur checkMobile:', err);
      throw new Error('La vérification du paiement mobile a échoué.');
    }
  }

  /** -----------------------------
   *  Vérifie la validation d'un paiement par carte
   * ------------------------------ */
  async checkBank(idUser: string): Promise<string> {
    try {
      const res = await firstValueFrom(
        this.http.post(
          `https://skillsopp.com/cardPayment/statut.php`,
          { idUser },
          { responseType: 'text' }
        )
      );
      return res;
    } catch (err) {
      console.error('Erreur checkBank:', err);
      throw new Error('Impossible de vérifier le paiement par carte.');
    }
  }

  /** -----------------------------
   *  Annule une course en attente
   * ------------------------------ */
  async annulerCourse(idUser: string): Promise<any> {
    try {
      const res = await firstValueFrom(
        this.http.post(`${this.API}/cancelCourse.php`, { idUser })
      );
      return res;
    } catch (err) {
      console.error('Erreur annulerCourse:', err);
      throw new Error('Impossible d’annuler la course.');
    }
  }
}
