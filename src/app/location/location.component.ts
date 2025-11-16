import { Component, OnInit } from '@angular/core';
import { LocationService } from '../services/location.service';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';

declare const google: any;

@Component({
  selector: 'app-location',
  templateUrl: './location.component.html',
  styleUrls: ['./location.component.scss'],
  imports: [CommonModule, FormsModule, IonicModule],
  standalone: true
})
export class LocationPage implements OnInit {
  map: any;
  directionsService: any;
  directionsRenderer: any;
  endAutocomplete: any;
  startPosition: any;

  distance: number = 0;
  duration: string = '';
  price: number = 0;
  showModal = false;
  selectedTransport = 'moto';

  transports = [
    { value: 'moto', label: 'Telimani', icon: 'assets/icons/motorbike.png', pricePerKm: 125 },
    { value: 'couriser', label: 'Coursier', icon: 'assets/icons/delivery-guy.png', pricePerKm: 125 },
    { value: 'voitureeco', label: 'Éco', icon: 'assets/icons/eco.png', pricePerKm: 225 },
    { value: 'confort', label: 'Confort', icon: 'assets/icons/confort.png', pricePerKm: 350 }
  ];

  constructor(private locationService: LocationService, private router: Router) {}

  ngOnInit() {
    this.initMap();
  }

  async initMap() {
    this.directionsService = new google.maps.DirectionsService();
    this.directionsRenderer = new google.maps.DirectionsRenderer();

    const coords = await this.locationService.getCurrentCoords();
    this.startPosition = { lat: coords.lat, lng: coords.lng };

    this.map = new google.maps.Map(document.getElementById('map'), {
      center: this.startPosition,
      zoom: 13
    });
    this.directionsRenderer.setMap(this.map);

    new google.maps.Marker({
      position: this.startPosition,
      map: this.map,
      title: 'Votre position actuelle'
    });

    const startInput = document.getElementById('start') as HTMLInputElement;
    startInput.value = 'Votre position actuelle';
    const endInput = document.getElementById('end') as HTMLInputElement;
    this.endAutocomplete = new google.maps.places.Autocomplete(endInput);
  }

  calculateRoute() {
    const endPlace = this.endAutocomplete.getPlace();

    if (!endPlace || !this.startPosition) {
      alert('Veuillez saisir un point d’arrivée valide.');
      return;
    }

    this.directionsService.route(
      {
        origin: this.startPosition,
        destination: endPlace.geometry.location,
        travelMode: google.maps.TravelMode.DRIVING
      },
      (response: any, status: string) => {
        if (status === 'OK') {
          this.directionsRenderer.setDirections(response);
          const route = response.routes[0].legs[0];
          this.distance = route.distance.value / 1000;
          this.duration = route.duration.text;
          this.updatePrice();
          this.showModal = true;

          // Sauvegarde
          localStorage.setItem('pointA', `${this.startPosition.lng},${this.startPosition.lat}`);
          localStorage.setItem('pointB', `${endPlace.geometry.location.lng()},${endPlace.geometry.location.lat()}`);
          localStorage.setItem('distanceTrajet', this.distance.toFixed(2));
          localStorage.setItem('tempsTrajet', this.duration);
        } else {
          alert('Erreur: ' + status);
        }
      }
    );
  }

  updatePrice() {
    const selected = this.transports.find(t => t.value === this.selectedTransport);
    if (selected) {
      this.price = Math.round(this.distance * selected.pricePerKm);
      localStorage.setItem('priceCourse', this.price.toString());
      localStorage.setItem('typeTransport', this.selectedTransport);
    }
  }

  closeModal() {
    this.showModal = false;
  }

  validateRide() {
    this.showModal = false;
    this.router.navigate(['/paiement']);
  }
}
