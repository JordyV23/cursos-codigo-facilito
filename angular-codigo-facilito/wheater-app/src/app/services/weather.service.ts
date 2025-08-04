// src/app/services/weather.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { WeatherData, ForecastData, City, CityWeather } from '../interfaces/';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class WeatherService {
  private readonly API_KEY = environment.openWeatherMapApiKey;
  private readonly BASE_URL = 'https://api.openweathermap.org/data/2.5';

  private citiesSubject = new BehaviorSubject<CityWeather[]>([]);
  public cities$ = this.citiesSubject.asObservable();

  // Ciudades principales de Costa Rica
  private costaRicaCities: City[] = [
    { id: 1, name: 'San José', province: 'San José', lat: 9.9281, lon: -84.0907, population: 288054 },
    { id: 2, name: 'Cartago', province: 'Cartago', lat: 9.8644, lon: -83.9194, population: 156600 },
    { id: 3, name: 'Alajuela', province: 'Alajuela', lat: 10.0162, lon: -84.2119, population: 254886 },
    { id: 4, name: 'Heredia', province: 'Heredia', lat: 9.9989, lon: -84.1165, population: 123616 },
    { id: 5, name: 'Puntarenas', province: 'Puntarenas', lat: 9.9763, lon: -84.8403, population: 115019 },
    { id: 6, name: 'Limón', province: 'Limón', lat: 9.9912, lon: -83.0333, population: 61072 },
    { id: 7, name: 'Liberia', province: 'Guanacaste', lat: 10.6346, lon: -85.4370, population: 62987 },
    { id: 8, name: 'Pérez Zeledón', province: 'San José', lat: 9.3263, lon: -83.6982, population: 65169 },
    { id: 9, name: 'Desamparados', province: 'San José', lat: 9.8975, lon: -84.0653, population: 229476 },
    { id: 10, name: 'Escazú', province: 'San José', lat: 9.9189, lon: -84.1408, population: 71667 },
    { id: 11, name: 'Santa Ana', province: 'San José', lat: 9.9314, lon: -84.1906, population: 49876 },
    { id: 12, name: 'Curridabat', province: 'San José', lat: 9.9236, lon: -84.0319, population: 65206 },
    { id: 13, name: 'Tibás', province: 'San José', lat: 9.9531, lon: -84.0786, population: 80647 },
    { id: 14, name: 'Moravia', province: 'San José', lat: 9.9617, lon: -84.0519, population: 58853 },
    { id: 15, name: 'Goicoechea', province: 'San José', lat: 9.9622, lon: -84.0558, population: 115084 },
    { id: 16, name: 'Flores', province: 'Heredia', lat: 10.0067, lon: -84.1561, population: 20307 },
    { id: 17, name: 'San Carlos', province: 'Alajuela', lat: 10.4314, lon: -84.4328, population: 163745 },
    { id: 18, name: 'Grecia', province: 'Alajuela', lat: 10.0669, lon: -84.3119, population: 76898 },
    { id: 19, name: 'Atenas', province: 'Alajuela', lat: 9.9719, lon: -84.3806, population: 25404 },
    { id: 20, name: 'Naranjo', province: 'Alajuela', lat: 10.0956, lon: -84.3839, population: 42713 },
    { id: 21, name: 'Palmares', province: 'Alajuela', lat: 10.0533, lon: -84.4331, population: 37152 },
    { id: 22, name: 'Poás', province: 'Alajuela', lat: 10.1000, lon: -84.2333, population: 30895 },
    { id: 23, name: 'Orotina', province: 'Alajuela', lat: 9.9186, lon: -84.5200, population: 21284 },
    { id: 24, name: 'Sarchí', province: 'Alajuela', lat: 10.0833, lon: -84.3500, population: 13622 },
    { id: 25, name: 'Upala', province: 'Alajuela', lat: 10.8981, lon: -85.0156, population: 44986 },
    { id: 26, name: 'Los Chiles', province: 'Alajuela', lat: 11.0372, lon: -84.7094, population: 25222 },
    { id: 27, name: 'Guatuso', province: 'Alajuela', lat: 10.6667, lon: -84.8667, population: 17281 },
    { id: 28, name: 'Turrialba', province: 'Cartago', lat: 9.9047, lon: -83.6814, population: 71592 },
    { id: 29, name: 'Paraíso', province: 'Cartago', lat: 9.8381, lon: -83.8694, population: 59759 },
    { id: 30, name: 'La Unión', province: 'Cartago', lat: 9.9583, lon: -84.0000, population: 99399 }
  ];

  private currentPage = 0;
  private readonly pageSize = 10;

  constructor(private http: HttpClient) {}

  getCurrentWeather(cityName: string): Observable<WeatherData> {
    const url = `${this.BASE_URL}/weather?q=${cityName},CR&appid=${this.API_KEY}&units=metric&lang=es`;
    return this.http.get<WeatherData>(url);
  }

  getForecast(cityName: string): Observable<ForecastData> {
    const url = `${this.BASE_URL}/forecast?q=${cityName},CR&appid=${this.API_KEY}&units=metric&lang=es`;
    return this.http.get<ForecastData>(url);
  }

  getCurrentWeatherByCoords(lat: number, lon: number): Observable<WeatherData> {
    const url = `${this.BASE_URL}/weather?lat=${lat}&lon=${lon}&appid=${this.API_KEY}&units=metric&lang=es`;
    return this.http.get<WeatherData>(url);
  }

  getForecastByCoords(lat: number, lon: number): Observable<ForecastData> {
    const url = `${this.BASE_URL}/forecast?lat=${lat}&lon=${lon}&appid=${this.API_KEY}&units=metric&lang=es`;
    return this.http.get<ForecastData>(url);
  }

  loadNextPage(): void {
    const startIndex = this.currentPage * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    const citiesToLoad = this.costaRicaCities.slice(startIndex, endIndex);

    if (citiesToLoad.length === 0) return;

    const currentCities = this.citiesSubject.value;
    const newCities: CityWeather[] = citiesToLoad.map(city => ({
      ...city,
      loading: true
    }));

    this.citiesSubject.next([...currentCities, ...newCities]);

    // Cargar datos del clima para cada ciudad
    citiesToLoad.forEach((city, index) => {
      this.getCurrentWeatherByCoords(city.lat, city.lon).pipe(
        catchError(error => {
          console.error(`Error loading weather for ${city.name}:`, error);
          return of(null);
        })
      ).subscribe(weather => {
        const cities = this.citiesSubject.value;
        const cityIndex = cities.findIndex(c => c.id === city.id);

        if (cityIndex !== -1) {
          cities[cityIndex] = {
            ...cities[cityIndex],
            weather: weather || undefined,
            loading: false,
            error: weather ? undefined : 'Error al cargar datos'
          };
          this.citiesSubject.next([...cities]);
        }
      });
    });

    this.currentPage++;
  }

  searchCities(query: string): Observable<CityWeather[]> {
    const filtered = this.costaRicaCities.filter(city =>
      city.name.toLowerCase().includes(query.toLowerCase()) ||
      city.province.toLowerCase().includes(query.toLowerCase())
    );

    return of(filtered.map(city => ({ ...city })));
  }

  getWeatherIcon(iconCode: string): string {
    return `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
  }

  getWeatherBackground(weatherMain: string): string {
    const backgrounds: { [key: string]: string } = {
      'Clear': 'from-yellow-400 to-yellow-600',
      'Clouds': 'from-gray-400 to-gray-600',
      'Rain': 'from-blue-400 to-blue-600',
      'Drizzle': 'from-blue-300 to-blue-500',
      'Thunderstorm': 'from-gray-700 to-purple-900',
      'Snow': 'from-blue-100 to-blue-300',
      'Mist': 'from-gray-300 to-gray-500',
      'Fog': 'from-gray-300 to-gray-500'
    };
    return backgrounds[weatherMain] || 'from-blue-400 to-purple-600';
  }

  resetPagination(): void {
    this.currentPage = 0;
    this.citiesSubject.next([]);
  }
}
