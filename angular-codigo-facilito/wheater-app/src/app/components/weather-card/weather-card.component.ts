// src/app/components/weather-card/weather-card.component.ts
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CityWeather } from '../../interfaces/';
import { WeatherService } from '../../services/weather.service';

@Component({
  selector: 'app-weather-card',
  templateUrl: './weather-card.component.html',
  styleUrls: ['./weather-card.component.css'],
})
export class WeatherCardComponent {
  @Input() cityWeather!: CityWeather;
  @Output() cardClick = new EventEmitter<CityWeather>();

  constructor(private weatherService: WeatherService) {}

  onCardClick(): void {
    this.cardClick.emit(this.cityWeather);
  }

  getWeatherIcon(iconCode: string): string {
    return this.weatherService.getWeatherIcon(iconCode);
  }

  getBackgroundGradient(): string {
    if (this.cityWeather.weather?.weather[0]) {
      return this.weatherService.getWeatherBackground(
        this.cityWeather.weather.weather[0].main
      );
    }
    return 'from-blue-400 to-purple-600';
  }

  getTemperatureColor(temp: number): string {
    if (temp >= 30) return 'text-red-400';
    if (temp >= 25) return 'text-orange-400';
    if (temp >= 20) return 'text-yellow-400';
    if (temp >= 15) return 'text-green-400';
    return 'text-blue-400';
  }

  getHumidityColor(humidity: number): string {
    if (humidity >= 80) return 'text-blue-400';
    if (humidity >= 60) return 'text-green-400';
    if (humidity >= 40) return 'text-yellow-400';
    return 'text-red-400';
  }

  getWindSpeedText(speed: number): string {
    if (speed < 2) return 'Calma';
    if (speed < 6) return 'Brisa suave';
    if (speed < 12) return 'Brisa moderada';
    if (speed < 20) return 'Brisa fuerte';
    return 'Viento fuerte';
  }

  formatTime(timestamp: number): string {
    return new Date(timestamp * 1000).toLocaleTimeString('es-CR', {
      hour: '2-digit',
      minute: '2-digit',
    });
  }
}
