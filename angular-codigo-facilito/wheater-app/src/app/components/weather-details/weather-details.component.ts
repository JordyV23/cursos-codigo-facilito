// src/app/components/weather-details/weather-details.component.ts
import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, forkJoin } from 'rxjs';
import { takeUntil, switchMap } from 'rxjs/operators';
import { WeatherService } from '../../services/weather.service';
import { WeatherData, ForecastData } from '../../interfaces/';

@Component({
  selector: 'app-weather-details',
  templateUrl: './weather-details.component.html',
  styleUrls: ['./weather-details.component.css']
})
export class WeatherDetailsComponent implements OnInit, OnDestroy {
  cityName: string = '';
  currentWeather?: WeatherData;
  forecast?: ForecastData;
  isLoading = true;
  error: string = '';

  private destroy$ = new Subject<void>();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private weatherService: WeatherService
  ) {}

  ngOnInit(): void {
    this.route.params.pipe(
      takeUntil(this.destroy$),
      switchMap(params => {
        this.cityName = params['name'];
        this.isLoading = true;
        this.error = '';

        return forkJoin({
          weather: this.weatherService.getCurrentWeather(this.cityName),
          forecast: this.weatherService.getForecast(this.cityName)
        });
      })
    ).subscribe({
      next: (data) => {
        this.currentWeather = data.weather;
        this.forecast = data.forecast;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading weather data:', error);
        this.error = 'No se pudieron cargar los datos del clima para esta ciudad';
        this.isLoading = false;
      }
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  goBack(): void {
    this.router.navigate(['/']);
  }

  getWeatherIcon(iconCode: string): string {
    return this.weatherService.getWeatherIcon(iconCode);
  }

  getBackgroundGradient(): string {
    if (this.currentWeather?.weather[0]) {
      return this.weatherService.getWeatherBackground(this.currentWeather.weather[0].main);
    }
    return 'from-blue-400 to-purple-600';
  }

  getDayName(timestamp: number): string {
    const date = new Date(timestamp * 1000);
    return date.toLocaleDateString('es-CR', { weekday: 'long' });
  }

  getDate(timestamp: number): string {
    const date = new Date(timestamp * 1000);
    return date.toLocaleDateString('es-CR', {
      day: 'numeric',
      month: 'short'
    });
  }

  getTime(timestamp: number): string {
    const date = new Date(timestamp * 1000);
    return date.toLocaleTimeString('es-CR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  groupForecastByDay() {
    if (!this.forecast) return [];

    const grouped: { [key: string]: any[] } = {};

    this.forecast.list.forEach(item => {
      const date = new Date(item.dt * 1000);
      const dateKey = date.toDateString();

      if (!grouped[dateKey]) {
        grouped[dateKey] = [];
      }
      grouped[dateKey].push(item);
    });

    return Object.keys(grouped).slice(0, 5).map(dateKey => ({
      date: new Date(dateKey),
      items: grouped[dateKey]
    }));
  }

  getWindDirection(degrees: number): string {
    const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    const index = Math.round(degrees / 22.5) % 16;
    return directions[index];
  }

  getUVIndexText(uvIndex: number): string {
    if (uvIndex <= 2) return 'Bajo';
    if (uvIndex <= 5) return 'Moderado';
    if (uvIndex <= 7) return 'Alto';
    if (uvIndex <= 10) return 'Muy Alto';
    return 'Extremo';
  }

  getPressureText(pressure: number): string {
    if (pressure > 1020) return 'Alta';
    if (pressure > 1000) return 'Normal';
    return 'Baja';
  }
}
