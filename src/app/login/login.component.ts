import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { NavController } from '@ionic/angular';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, HttpClientModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
})
export class LoginComponent implements OnInit {
  fb = inject(FormBuilder);
  http = inject(HttpClient);
  private navCtrl = inject(NavController);

  API_ENDPOINT = 'https://g0cpxc.n0c.world/app/wodi/register.php';

  loginForm = this.fb.group({
    country: ['ml'],
    phone: ['', [Validators.required, Validators.pattern(/^\d{8}$/)]],
    password: ['', Validators.required],
  });

  splashVisible = true;
  loginVisible = false;
  btnLoading = false;
  message = '';
  toastMessage = '';

  ngOnInit() {
    // Si userId existant => rediriger directement
    if (localStorage.getItem('userId')) {
      setTimeout(() => this.navCtrl.navigateForward('/location'), 800);
    }

    // Splash -> Login
    setTimeout(() => {
      this.splashVisible = false;
      this.loginVisible = true;
    }, 2200);
  }

  showToast(msg: string, timeout = 3000) {
    this.toastMessage = msg;
    setTimeout(() => (this.toastMessage = ''), timeout);
  }

  async login() {
    if (this.loginForm.invalid) return;

    this.btnLoading = true;
    this.message = '';

    const { phone, password, country } = this.loginForm.value as { phone: string; password: string; country: string };
    const payload = { num: phone, code: country, mdp: password };

    try {
      const data: any = await this.http.post(this.API_ENDPOINT, payload).toPromise();

      if (data.success) {
        localStorage.setItem('num', phone!);
        localStorage.setItem('userId', data.userId || data.id || '');
        if (data.userNom) localStorage.setItem('nom', data.userNom);
        if (data.userPrenom) localStorage.setItem('prenom', data.userPrenom);

        if (data.quoi === 'login') {
          this.showToast('Connexion réussie. Redirection...');
          setTimeout(() => (window.location.href = 'mapsss.html'), 800);
        } else {
          this.showToast('Inscription réussie. Compléter le profil...');
          setTimeout(() => (window.location.href = 'info_acount.html'), 900);
        }
      } else {
        this.errorState(data.error || 'Erreur serveur. Réessaye plus tard.');
      }
    } catch (err) {
      console.error(err);
      this.errorState('Impossible de contacter le serveur. Vérifie ta connexion.');
    }
  }

  errorState(msg: string) {
    this.btnLoading = false;
    this.message = msg;
    this.showToast(msg, 3500);
  }
}
