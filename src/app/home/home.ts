import { Component, OnInit, AfterViewInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule, MenuController, NavController } from '@ionic/angular';
import { Geolocation } from '@capacitor/geolocation';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, IonicModule],
  templateUrl: './home.html',
  styleUrls: ['./home.scss'],
})
export class Home implements OnInit, AfterViewInit {

  username : string='';
  currentLocation: string = '';

  private menuCtrl = inject(MenuController);
  private navCtrl = inject(NavController);

  latitude!: number;
  longitude!: number;

  ngOnInit() {
    this.autoInit();
    this.loadUser();
  }

  ngAfterViewInit() {
    this.autoLoadMap();
  }

  // ---------------------------------------------------------
  // 🔥 AUTO INITIALISATION
  // ---------------------------------------------------------
  async autoInit() {
    await this.autoGetCoordinates();
    await this.autoReverseGeocode();
  }


  async loadUser() {
    try {
      const res = await fetch('https://g0cpxc.n0c.world/app/wodi/register.php');
      const data = await res.json();

      if (data && data.username) {
        this.username = data.username;
      }
    } catch (err) {
      console.error('Erreur lors du chargement de l’utilisateur', err);
    }
  }

  // ---------------------------------------------------------
  // 📍 AUTO GEOLOCALISATION (aucun bouton, aucune action)
  // ---------------------------------------------------------
  async autoGetCoordinates() {
    const perm = await Geolocation.requestPermissions();

    const pos = await Geolocation.getCurrentPosition({
      enableHighAccuracy: true,
    });

    this.latitude = pos.coords.latitude;
    this.longitude = pos.coords.longitude;
  }

  // ---------------------------------------------------------
  // 🏙️ AUTO REVERSE GEOCODING (sans API key manuelle)
  // → utilise la géocodification native Android/iOS
  // ---------------------------------------------------------
  async autoReverseGeocode() {
    const result = await this.reverseGeocode(this.latitude, this.longitude);

    
  }

  async reverseGeocode(lat: number, lon: number): Promise<string> {
    const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`;

    try {
      const response = await fetch(url);
      const data = await response.json();

      if (data && data.display_name) {
        return data.display_name;
      } else {
        return 'Adresse introuvable';
      }
    } catch (e) {
      console.error('Erreur reverse geocode', e);
      return 'Adresse indisponible';
    }
  }

  // ---------------------------------------------------------
  // 🗺️ AUTO MAP (sans intervention)
  // ---------------------------------------------------------
  async autoLoadMap() {
    const mapEl = document.getElementById('map');
    if (!mapEl) return;

    const googleMaps = await this.loadGoogleMapsSDK();
    const center = { lat: this.latitude, lng: this.longitude };

    new googleMaps.Map(mapEl, {
      center,
      zoom: 15,
      disableDefaultUI: true,
    });
  }

  // ---------------------------------------------------------
  // 🔌 CHARGEMENT AUTOMATIQUE DU SDK GOOGLE MAPS
  // ---------------------------------------------------------
  async loadGoogleMapsSDK(): Promise<any> {
    return new Promise((resolve) => {
      if ('google' in window) {
        resolve((window as any).google.maps);
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://maps.googleapis.com/maps/api/js?key=auto'; // clé gérée côté config
      script.async = true;
      script.defer = true;
      script.onload = () => {
        resolve((window as any).google.maps);
      };
      document.body.appendChild(script);
    });
  }

  // ---------------------------------------------------------
  // 🚦 NAVIGATION AUTOMATIQUE DES ACTIONS
  // ---------------------------------------------------------
  toggleMenu() {
    this.menuCtrl.toggle();
  }

  goToLocation() {
    this.navCtrl.navigateForward('/location');
  }

  openHistory() {
    this.navCtrl.navigateForward('/history');
  }

  openWallet() {
    this.navCtrl.navigateForward('/wallet');
  }

}
