import { Component, OnInit } from '@angular/core';
import { LocationService } from '../services/location.service';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';

@Component({
  selector: 'app-location',
  templateUrl: './location.component.html',
  styleUrls: ['./location.component.scss'],
  imports: [CommonModule, FormsModule, IonicModule],
  standalone: true,
})
export class LocationPage implements OnInit {

  // --- Positions ---
  startPosition: any;
  endPosition: any;

  // --- Autocomplete ---
  searchText = '';
  suggestions: any[] = [];

  // --- Résultats itinéraire ---
  distance = 0;
  duration = 0;
  price = 0;
  showModal = false;

  selectedTransport = 'moto';

  transports = [
    { value: 'moto', label: 'Telimani', icon: 'assets/icons/motorbike.png', pricePerKm: 125 },
    { value: 'couriser', label: 'Coursier', icon: 'assets/icons/delivery-guy.png', pricePerKm: 125 },
    { value: 'voitureeco', label: 'Éco', icon: 'assets/icons/eco.png', pricePerKm: 225 },
    { value: 'confort', label: 'Confort', icon: 'assets/icons/confort.png', pricePerKm: 350 }
  ];

  constructor(
    private locationService: LocationService,
    private router: Router
  ) {}

  async ngOnInit() {
    // 1️⃣ Récupérer géoloc
    const coords = await this.locationService.getCurrentCoords();
    this.startPosition = coords;

    // 2️⃣ Charger la carte
    setTimeout(() => {
      this.locationService.initMap(coords.lat, coords.lng, 'map');
    }, 100);
  }

  // ---------------------------------------------------------
  // 🔍 Autocomplete adresse
  // ---------------------------------------------------------
  async searchAddress() {
    if (this.searchText.trim().length < 2) {
      this.suggestions = [];
      return;
    }
    this.suggestions = await this.locationService.searchAddress(this.searchText);
  }

  // ---------------------------------------------------------
  // 📌 Choisir l'adresse dans la liste
  // ---------------------------------------------------------
  selectAddress(item: any) {
    this.searchText = item.label;
    this.endPosition = { lat: item.lat, lng: item.lng };
    this.suggestions = [];
  }

  // ---------------------------------------------------------
  // 🛣️ Calcul d'itinéraire
  // ---------------------------------------------------------
  async calculateRoute() {
    if (!this.endPosition) {
      alert("Veuillez choisir un point d'arrivée.");
      return;
    }

    const route = await this.locationService.getRoute(this.startPosition, this.endPosition);

    this.distance = Number(route.distance.toFixed(2)); // KM
    this.duration = Math.round(route.duration); // Minutes

    // Afficher l'itinéraire sur la map
    this.locationService.showRoute(route.geometry);

    // Calcul du prix
    this.updatePrice();

    this.showModal = true;

    // 🔥 Sauvegarde LocalStorage
    localStorage.setItem('pointA', `${this.startPosition.lng},${this.startPosition.lat}`);
    localStorage.setItem('pointB', `${this.endPosition.lng},${this.endPosition.lat}`);
    localStorage.setItem('distanceTrajet', this.distance.toString());
    localStorage.setItem('tempsTrajet', this.duration.toString());
  }

  // ---------------------------------------------------------
  // 💰 Mise à jour prix selon le transport
  // ---------------------------------------------------------
  updatePrice() {
    const selected = this.transports.find(t => t.value === this.selectedTransport);
    if (selected) {
      this.price = Math.round(this.distance * selected.pricePerKm);

      localStorage.setItem('priceCourse', this.price.toString());
      localStorage.setItem('typeTransport', this.selectedTransport);
    }
  }

  // ---------------------------------------------------------
  // ❌ Fermer Modal
  // ---------------------------------------------------------
  closeModal() {
    this.showModal = false;
  }

  // ---------------------------------------------------------
  // ✔ Valider la course
  // ---------------------------------------------------------
  validateRide() {
    this.showModal = false;
    this.router.navigate(['/payment']);
  }
}
