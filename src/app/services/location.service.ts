import { Injectable } from '@angular/core';
import { Geolocation } from '@capacitor/geolocation';
import * as L from 'leaflet';

@Injectable({
  providedIn: 'root',
})
export class LocationService {

  private map!: L.Map;
  private routeLayer: L.GeoJSON | null = null;

  // 👉 Clé OpenRouteService GRATUITE (à mettre dans environment.ts)
  private ORS_API_KEY = 'YOUR_ORS_API_KEY';

  constructor() {}

  // -------------------------------------------------------------------
  // 📍 OBTENIR COORDONNÉES GPS
  // -------------------------------------------------------------------
  async getCurrentCoords(): Promise<{ lat: number; lng: number }> {
    const pos = await Geolocation.getCurrentPosition({
      enableHighAccuracy: true,
    });

    return {
      lat: pos.coords.latitude,
      lng: pos.coords.longitude,
    };
  }

  // -------------------------------------------------------------------
  // 🗺️ INITIALISATION DE LA MAP LEAFLET
  // -------------------------------------------------------------------
  initMap(lat: number, lng: number, mapId = 'map') {
    if (this.map) return;

    this.map = L.map(mapId).setView([lat, lng], 14);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap',
    }).addTo(this.map);

    L.marker([lat, lng]).addTo(this.map).bindPopup('Votre position');
  }

  // -------------------------------------------------------------------
  // 🔍 AUTOCOMPLETE ADRESSE — API Photon (gratuite)
  // -------------------------------------------------------------------
  async searchAddress(query: string): Promise<any[]> {
    const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=5`;

    const res = await fetch(url);
    const data = await res.json();
    return data.features.map((f: any) => ({
      label: f.properties.name + ', ' + f.properties.city,
      lat: f.geometry.coordinates[1],
      lng: f.geometry.coordinates[0],
    }));
  }

  // -------------------------------------------------------------------
  // 🛣️ CALCUL D’ITINÉRAIRE / DISTANCE / DURÉE (ORS)
  // -------------------------------------------------------------------
  async getRoute(start: any, end: any) {
    const url = `https://api.openrouteservice.org/v2/directions/driving-car`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': this.ORS_API_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        coordinates: [
          [start.lng, start.lat],
          [end.lng, end.lat]
        ]
      }),
    });

    const data = await response.json();
    const route = data.features[0];

    return {
      distance: route.properties.summary.distance / 1000, // km
      duration: route.properties.summary.duration / 60,   // minutes
      geometry: route.geometry,
    };
  }

  // -------------------------------------------------------------------
  // 🧭 AFFICHER L’ITINÉRAIRE SUR LA MAP
  // -------------------------------------------------------------------
  showRoute(geometry: any) {
    if (this.routeLayer) {
      this.map.removeLayer(this.routeLayer);
    }

    this.routeLayer = L.geoJSON(geometry, {
      style: { color: '#1e90ff', weight: 5 }
    }).addTo(this.map);

    this.map.fitBounds(this.routeLayer.getBounds());
  }
}
