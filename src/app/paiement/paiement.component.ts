import { HttpClient } from '@angular/common/http';
import { Component, ElementRef, inject, OnInit, ViewChild } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';


@Component({
  selector: 'app-paiement',
  imports: [IonicModule, CommonModule, FormsModule],
  templateUrl: './paiement.component.html',
  styleUrls: ['./paiement.component.scss'],
  standalone: true,
})
export class PaiementComponent  implements OnInit {

  http = inject(HttpClient);

  @ViewChild('cashPopup') cashPopup!: ElementRef;
  priceCourse = localStorage.getItem('priceCourse') || '0';
  splashVisible = false;

  ngOnInit() {
    // Masquer certaines options si besoin
    const userId = Number(localStorage.getItem('userId'));
    if ((userId > 145 && userId < 150) || userId === 59) {
      this.hidePaymentOptions = true;
    }

    if (localStorage.getItem('first_course') === 'oui') {
      this.showReduc = true;
    }
  }

  showReduc = false;
  hidePaymentOptions = false;

  applyReduc() {
    const newPrice = Math.round(Number(this.priceCourse) / 2);
    localStorage.setItem('priceCourse', newPrice.toString());
    localStorage.setItem('first_course', 'non');
    this.priceCourse = newPrice.toString();
    this.showReduc = false;
  }

  openPopup() {
    this.cashPopup.nativeElement.classList.add('active');
    this.startCourseRequest();
  }

  startCourseRequest() {
    const url = 'https://g0cpxc.n0c.world/app/wodi/demandeCourse.php';
    const data = {
      idUser: localStorage.getItem('userId'),
      depart: localStorage.getItem('pointA'),
      arrive: localStorage.getItem('pointB'),
      prix: localStorage.getItem('priceCourse'),
      tempsTrajet: localStorage.getItem('tempsTrajet'),
      distanceTrajet: localStorage.getItem('distanceTrajet'),
      typeTransport: localStorage.getItem('typeTransport')
    };

    this.http.post(url, data).subscribe({
      next: () => setInterval(() => this.stateCourse(), 2000),
      error: () => this.cashPopup.nativeElement.classList.remove('active')
    });
  }

  stateCourse() {
    const url = 'https://g0cpxc.n0c.world/app/wodi/getStateCourse.php';
    const idUser = localStorage.getItem('userId');
    this.http.post<any>(url, { idUser }).subscribe({
      next: (response: { statut: string; }) => {
        if (response.statut === 'chauffeur trouver') {
          // Ici tu peux mettre à jour le DOM avec les données du chauffeur
          // Exemple : response.prenom, response.nom, response.img, response.nom_voiture...
        }
      },
      error: (err: any) => console.error(err)
    });
  }

  mobileMoney() {
    this.cashPopup.nativeElement.classList.add('active');
    // Ici tu peux afficher le bouton "valider le paiement"
  }

  validateMobilePayment() {
    const uniqueCode = this.generateUniqueCode();
    const url = `https://g0cpxc.n0c.world/app/wodi/mobile.php?price=${this.priceCourse}&uniqueCode=${uniqueCode}`;
    const ref = (window as any).cordova.InAppBrowser.open(url, '_blank', 'location=yes');

    ref.addEventListener('exit', () => this.checkMobilePayment(uniqueCode));
  }

  generateUniqueCode() {
    const timestamp = Date.now().toString(36);
    const randomPart = Math.random().toString(36).substring(2, 8);
    return timestamp + randomPart;
  }

  checkMobilePayment(uniqueCode: string) {
    const urlC = 'https://g0cpxc.n0c.world/app/wodi/statut.php';
    const data = `uniqueCode=${uniqueCode}`;

    const xhr = new XMLHttpRequest();
    xhr.open('POST', urlC, true);
    xhr.setRequestHeader('Content-Type', 'application/x-www-form-urlencoded; charset=UTF-8');
    xhr.onload = () => {
      if (xhr.responseText === 'PURCHASED') {
        this.startCourseRequest();
      } else {
        alert('Paiement échoué, réessayez plus tard');
      }
    };
    xhr.send(data);
  }

  validateBankPayment() {
    const url = `https://skillsopp.com/cardPayment/heron.php?price=${this.priceCourse}`;
    const ref = (window as any).cordova.InAppBrowser.open(url, '_blank', 'location=yes');

    ref.addEventListener('exit', () => this.checkBankPayment());
  }

  checkBankPayment() {
    const urlC = 'https://skillsopp.com/cardPayment/statut.php';
    const data = `idUser=${localStorage.getItem('userId')}`;

    const xhr = new XMLHttpRequest();
    xhr.open('POST', urlC, true);
    xhr.setRequestHeader('Content-Type', 'application/x-www-form-urlencoded; charset=UTF-8');
    xhr.onload = () => {
      if (xhr.responseText === 'PURCHASED') {
        this.startCourseRequest();
      } else {
        alert('Paiement échoué, réessayez plus tard');
      }
    };
    xhr.send(data);
  }

  cancelCourse() {
    const url = 'https://g0cpxc.n0c.world/app/wodi/annuler_course.php';
    this.http.post(url, `idUser=${localStorage.getItem('userId')}`, { responseType: 'text' }).subscribe({
      next: () => window.location.href = '/location',
      error: () => this.cashPopup.nativeElement.classList.remove('active')
    });
  }

}
