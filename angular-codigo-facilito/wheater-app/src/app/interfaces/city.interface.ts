import { WeatherData } from "./weather.interface";

export interface City {
  id: number;
  name: string;
  province: string;
  lat: number;
  lon: number;
  population?: number;
}

export interface CityWeather extends City {
  weather?: WeatherData;
  loading?: boolean;
  error?: string;
}
