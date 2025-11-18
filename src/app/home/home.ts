import { Component, OnInit, AfterViewInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule, MenuController, NavController } from '@ionic/angular';
import { Geolocation } from '@capacitor/geolocation';

// LEAFLET
import * as L from 'leaflet';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, IonicModule],
  templateUrl: './home.html',
  styleUrls: ['./home.scss'],
})
export class Home implements OnInit, AfterViewInit {

  username: string = '';
  currentLocation: string = '';

  private menuCtrl = inject(MenuController);
  private navCtrl = inject(NavController);

  latitude!: number;
  longitude!: number;

  map!: L.Map;  
  marker!: L.Marker;

  ngOnInit() {
    this.initUser();
    this.autoInit();
  }

  ngAfterViewInit() {
    // autoLoadMap sera appelé juste après la localisation
  }

  // =======================================================
  // 🔥 AUTO INITIALISATION
  // =======================================================
  async autoInit() {
    await this.getCoordinates();
    await this.reverseGeocode();
    await this.loadMap();
  }

  // =======================================================
  // 👤 CHARGEMENT UTILISATEUR (exemple)
  // =======================================================
  async initUser() {
    try {
      const res = await fetch('https://g0cpxc.n0c.world/app/wodi/register.php');
      const data = await res.json();

      if (data?.username) {
        this.username = data.username;
      }
    } catch (err) {
      console.error('Erreur chargement utilisateur :', err);
    }
  }

  // =======================================================
  // 📍 GEOLOCALISATION
  // =======================================================
  async getCoordinates() {
    try {
      await Geolocation.requestPermissions();

      const pos = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
      });

      this.latitude = pos.coords.latitude;
      this.longitude = pos.coords.longitude;

    } catch (err) {
      console.error('Erreur GPS :', err);
      alert('Impossible de récupérer la position GPS.');
    }
  }

  // =======================================================
  // 🌍 REVERSE GEOCODE (Nominatim)
  // =======================================================
  async reverseGeocode() {
    const url = `https://nominatim.openstreetmap.org/reverse?lat=${this.latitude}&lon=${this.longitude}&format=json`;

    try {
      const res = await fetch(url);
      const data = await res.json();
      this.currentLocation = data?.display_name ?? 'Adresse introuvable';
    } catch (err) {
      console.error('Erreur reverse geocode :', err);
      this.currentLocation = 'Adresse indisponible';
    }
  }

  // =======================================================
  // 🗺️ LEAFLET MAP (chargement automatique)
  // =======================================================
  async loadMap() {
    const mapEl = document.getElementById('map');
    if (!mapEl) {
      console.warn('Map element introuvable');
      return;
    }

    // Initialisation Leaflet
    this.map = L.map('map', {
      zoomControl: false,
      attributionControl: false
    }).setView([this.latitude, this.longitude], 15);

    // Tuile OpenStreetMap gratuite
    L.tileLayer('https://{s}.tile.openstreetmap.fr/osmfr/{z}/{x}/{y}.png', {
      maxZoom: 20,
    }).addTo(this.map);

    // Marqueur utilisateur
    this.marker = L.marker([this.latitude, this.longitude], {
      icon: L.icon({
        iconUrl: 'assets/icons/pin.png', // Icône perso (ou leaflet par défaut)
        iconSize: [35, 35],
        iconAnchor: [17, 35],
      }),
    }).addTo(this.map)
      .bindPopup('Vous êtes ici')
      .openPopup();
  }

  // =======================================================
  // 🚦 NAVIGATION
  // =======================================================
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
