import { HttpClient } from '@angular/common/http';
import { Component, ElementRef, inject, OnInit, ViewChild } from '@angular/core';
import { IonicModule, NavController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PaiementService } from '../services/paiement.service';
import { environment } from '../../environments/environment';
import { firstValueFrom } from 'rxjs';
import lottie from 'lottie-web';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';


declare var cordova: any;
declare var FedaPay: any;

@Component({
  selector: 'app-paiement',
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule,],
  templateUrl: './paiement.component.html',
  styleUrls: ['./paiement.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA] 
})
export class PaiementComponent implements OnInit {

  @ViewChild('cashPopup') cashPopup!: ElementRef;
  @ViewChild('lottieLoader') lottieLoader!: ElementRef;
  @ViewChild('lottieSuccess') lottieSuccess!: ElementRef;

    private API = environment.apiUrl;  
    private BANK = environment.https; 
    isDark = false;
    showFullLoader = false;
  // Injections
  http = inject(HttpClient);
  paiementService = inject(PaiementService);
  nav = inject(NavController);

  // UI States
  selectedPayment: 'cash' | 'mobile' | 'bank' | '' = '';
  hidePaymentOptions = false;
  showReduc = false;

  // Price
  priceCourse = localStorage.getItem('priceCourse') || '0';

  // Payment options list
  paymentMethods = [
    { value: 'cash', label: 'Paiement à la livraison', img: 'assets/img/cash-on-delivery.png', description: 'Payez en liquide à la livraison' },
    { value: 'mobile', label: 'Mobile Money', img: 'assets/img/smartphone.png', description: 'Payez directement via votre mobile' },
    { value: 'bank', label: 'Carte Bancaire', img: 'assets/img/debit-card.png', description: 'Payez avec votre carte bancaire' }
  ];

  ngOnInit() {
    const userId = Number(localStorage.getItem('userId'));

    // Cas client interne → paiement forcé cash
    if ((userId > 145 && userId < 150) || userId === 59) {
      this.hidePaymentOptions = true;
    }

    // Réduction 1ère course
    if (localStorage.getItem('first_course') === 'oui') {
      this.showReduc = true;
    }
  }

  ngAfterViewInit() {
  // initialiser dark mode automatique
  this.setupAutoDarkMode();

  // load small lottie for loader but only when element is present
  // lottieLoader initialisation lazy (shown when needed)
}

setupAutoDarkMode() {
  const mq = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)');
  this.isDark = mq ? mq.matches : false;
  this.applyTheme(this.isDark ? 'dark' : 'light');

  if (mq && mq.addEventListener) {
    mq.addEventListener('change', (e: MediaQueryListEvent) => {
      this.isDark = e.matches;
      this.applyTheme(this.isDark ? 'dark' : 'light');
    });
  } else if (mq && (mq as any).addListener) {
    // fallback
    (mq as any).addListener((e: any) => {
      this.isDark = e.matches;
      this.applyTheme(this.isDark ? 'dark' : 'light');
    });
  }
}
  applyTheme(theme: 'dark' | 'light') {
  document.documentElement.setAttribute('data-theme', theme);
  // optionally add a class to the ion-content root
  this.isDark = theme === 'dark';
}


showLoader() {
  this.showFullLoader = true;
  // init lottie loader
  setTimeout(() => {
    if (this.lottieLoader && this.lottieLoader.nativeElement) {
      lottie.destroy(); // safe destroy any previous
      lottie.loadAnimation({
        container: this.lottieLoader.nativeElement,
        renderer: 'svg',
        loop: true,
        autoplay: true,
        // tu peux remplacer par ton animation JSON (assets)
        path: '/assets/loader.gif'
      });
    }
  }, 50);
}

hideLoader() {
  this.showFullLoader = false;
  lottie.destroy(); // destroy lottie instance
}

  /** -----------------------------
   *  Demande une course
   * ------------------------------ */
  /*** RÉDUCTION ***/
  applyReduc() {
    const newPrice = Math.round(Number(this.priceCourse) / 2);

    localStorage.setItem('priceCourse', newPrice.toString());
    localStorage.setItem('first_course', 'non');

    this.priceCourse = newPrice.toString();
    this.showReduc = false;
  }

  /*** POPUP CASH ***/
  openPopup() {
    this.cashPopup.nativeElement.classList.add('active');
    this.startCourseRequest();
  }

  /*******************************
   *   ⚡ DÉMARRER UNE COURSE
   *******************************/
  async startCourseRequest() {
    const data = {
      idUser: localStorage.getItem('userId'),
      depart: localStorage.getItem('pointA'),
      arrive: localStorage.getItem('pointB'),
      prix: localStorage.getItem('priceCourse'),
      tempsTrajet: localStorage.getItem('tempsTrajet'),
      distanceTrajet: localStorage.getItem('distanceTrajet'),
      typeTransport: localStorage.getItem('typeTransport'),
    };

    try {
      await this.paiementService.demandeCourse(data);
      setInterval(() => this.stateCourse(), 2000);
    } catch (e) {
      this.cashPopup.nativeElement.classList.remove('active');
    }
  }

  async stateCourse() {
    const idUser = localStorage.getItem('userId');
    if (!idUser) return;

    try {
      const response = await this.paiementService.getStateCourse(idUser);

      if (response.statut === 'chauffeur trouver') {
        console.log('Chauffeur trouvé :', response);
        this.nav.navigateForward('/order-details');
      }
    } catch (e) {
      console.error(e);
    }
  }

  /***********************************
   *         ⚡ CASH PAYMENT
   ***********************************/
  payCash() {
    this.openPopup();
  }

  /***********************************
   *       ⚡ MOBILE MONEY PAYMENT
   ***********************************/
  mobileMoney() {
    this.cashPopup.nativeElement.classList.add('active');
  }

  validateMobilePayment() {
    const uniqueCode = this.generateUniqueCode();
    const url = `${this.API}mobile.php?price=${this.priceCourse}&uniqueCode=${uniqueCode}`;

    const ref = cordova.InAppBrowser.open(url, '_blank', 'location=yes');

    ref.addEventListener('exit', () => this.checkMobilePayment(uniqueCode));
  }

  async checkMobilePayment(uniqueCode: string) {
    const res = await this.paiementService.checkMobile(uniqueCode);

    if (res === 'PURCHASED') this.startCourseRequest();
    else alert('Paiement échoué.');
  }

  /***********************************
   *       ⚡ BANK CARD PAYMENT
   ***********************************/
  validateBankPayment() {
    const url = `${this.BANK}heron.php?price=${this.priceCourse}`;
    const ref = cordova.InAppBrowser.open(url, '_blank', 'location=yes');

    ref.addEventListener('exit', () => this.checkBank());
  }

  async checkBank() {
    const id = localStorage.getItem('userId');
    if (!id) return;

    const res = await this.paiementService.checkBank(id);

    if (res === 'PURCHASED') this.startCourseRequest();
    else alert('Paiement échoué.');
  }

  /***********************************
   *             ANNULATION
   ***********************************/
  async cancelCourse() {
    const idUser = localStorage.getItem('userId');
    if (!idUser) return;

    await this.paiementService.annulerCourse(idUser);
    window.location.href = '/location';
  }

  /***********************************
   *       UTIL: CODE UNIQUE
   ***********************************/
  generateUniqueCode() {
    return Date.now().toString(36) + Math.random().toString(36).substring(2, 8);
  }
}
