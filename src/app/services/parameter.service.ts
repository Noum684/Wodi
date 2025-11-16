import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { lastValueFrom } from 'rxjs';

declare const cordova: any;

@Injectable({ providedIn: 'root' })
export class ParametresService {
  apiBase = 'https://g0cpxc.n0c.world/app/wodi';

  constructor(private http: HttpClient) {}

  async getSolde(userId: string): Promise<number> {
    const req = this.http.post(`${this.apiBase}/get_solde.php`, { idUser: userId });
    const res = await lastValueFrom(req);
    return Number(res) || 0;
  }

  async getHistorique(userId: string): Promise<any[]> {
    const req = this.http.post(`${this.apiBase}/get_historique.php`, { idUser: userId });
    const res = await lastValueFrom(req);
    return typeof res === 'string' ? JSON.parse(res) : (res as any[]);
  }

  async rechargeCompte(montant: number, type: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const url =
        type === 'mobile'
          ? `${this.apiBase}/mobile.php?price=${montant}`
          : `https://skillsopp.com/cardPayment/heron.php?price=${montant}`;

      if (cordova && cordova.InAppBrowser) {
        const ref = cordova.InAppBrowser.open(url, '_blank', 'location=yes');

        ref.addEventListener('exit', async () => {
          try {
            const stat = await lastValueFrom(
              this.http.post(`${this.apiBase}/statut.php`, { price: montant })
            );
            if (stat === 'PURCHASED') resolve();
            else reject();
          } catch {
            reject();
          }
        });
      } else {
        alert('Paiement non disponible hors application mobile.');
        reject();
      }
    });
  }
}
