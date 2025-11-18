import { Component, OnInit } from '@angular/core';
import { NavController } from '@ionic/angular';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

declare var cordova: any;
declare var FedaPay: any;

@Component({
  selector: 'app-payment',
  imports: [IonicModule, CommonModule, FormsModule],
  standalone: true,
  templateUrl: './payment.component.html',
  styleUrls: ['./payment.component.scss'],
})
export class PaymentComponent implements OnInit {

  selectedPayment: 'cash' | 'mobile' | 'bank' | '' = '';
  price: string = '';

  paymentMethods = [
    { value: 'cash', label: 'Paiement à la livraison', img: 'assets/img/cash-on-delivery.png', description: 'Payez en liquide au moment de la livraison' },
    { value: 'mobile', label: 'Mobile Money', img: 'assets/img/smartphone.png', description: 'Payez directement via votre mobile' },
    { value: 'bank', label: 'Carte Bancaire', img: 'assets/img/debit-card.png', description: 'Payez avec votre carte bancaire' }
  ];

  constructor(private navCtrl: NavController) {}

  ngOnInit() {
    this.price = localStorage.getItem('priceCourse') || '0';
    if (this.selectedPayment === 'mobile') setTimeout(() => this.initFedaPay(), 500);
  }

  payCash() {
    const url = 'https://g0cpxc.n0c.world/app/demandeCourse.php';
    const data = new URLSearchParams({
      idUser: localStorage.getItem('userId') || '',
      depart: localStorage.getItem('pointA') || '',
      arrive: localStorage.getItem('pointB') || '',
      prix: this.price,
      tempsTrajet: localStorage.getItem('tempsTrajet') || '',
      distanceTrajet: localStorage.getItem('distanceTrajet') || '',
      typeTransport: localStorage.getItem('typeTransport') || '',
    });

    fetch(url, { method: 'POST', body: data.toString() })
      .then(() => this.navCtrl.navigateForward('/order-details'))
      .catch(err => console.error(err));
  }

  payBank() {
    if (cordova && cordova.InAppBrowser) {
      const url = `https://skillsopp.com/cardPayment/heron.php?price=${this.price}`;
      const ref = cordova.InAppBrowser.open(url, '_blank', 'location=yes');

      ref.addEventListener('exit', () => {
        const statusUrl = 'https://skillsopp.com/cardPayment/statut.php';
        const formData = new URLSearchParams({ idUser: localStorage.getItem('userId') || '' });

        fetch(statusUrl, { method: 'POST', body: formData.toString() })
          .then(res => res.text())
          .then(text => {
            if (text === 'PURCHASED') this.payCash();
            else alert('Paiement échoué. Réessayez plus tard.');
          });
      });
    } else {
      alert("InApp Browser n'est pas disponible dans cet environnement.");
    }
  }

  initFedaPay() {
    FedaPay.init('#mobilePayBtn', {
      public_key: 'pk_live_dP-KcBC7mNjzNDE77tKjVZ8c',
      transaction: { amount: this.price, description: 'Course' },
      customer: { email: "mohamedtangara1998@gmail.com", lastname: "test", firstname: "test" },
      onComplete: (reason: any) => {
        const content = Object.values(reason);
        if (content[0] === "CHECKOUT COMPLETE") this.payCash();
        else alert("Erreur lors du paiement. Réessayez.");
      }
    });
  }
}
