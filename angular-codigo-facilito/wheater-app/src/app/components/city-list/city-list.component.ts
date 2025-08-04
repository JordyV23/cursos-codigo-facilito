// src/app/components/city-list/city-list.component.ts
import { Component, OnInit, OnDestroy, HostListener } from '@angular/core';
import { Router } from '@angular/router';
import { Subject, Observable } from 'rxjs';
import { takeUntil, switchMap } from 'rxjs/operators';
import { WeatherService } from '../../services/weather.service';
import { CityWeather } from '../../interfaces/';

@Component({
  selector: 'app-city-list',
  templateUrl: './city-list.component.html',
  styleUrls: ['./city-list.component.css']
})
export class CityListComponent implements OnInit, OnDestroy {
  cities$: Observable<CityWeather[]>;
  filteredCities: CityWeather[] = [];
  allCities: CityWeather[] = [];
  isLoading = false;
  isSearching = false;
  hasMoreData = true;
  private destroy$ = new Subject<void>();

  constructor(
    private weatherService: WeatherService,
    private router: Router
  ) {
    this.cities$ = this.weatherService.cities$;
  }

  ngOnInit(): void {
    // Suscribirse a las ciudades del servicio
    this.cities$.pipe(
      takeUntil(this.destroy$)
    ).subscribe(cities => {
      this.allCities = cities;
      if (!this.isSearching) {
        this.filteredCities = cities;
      }
      this.isLoading = false;
    });

    // Cargar primera página
    this.loadMoreCities();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  @HostListener('window:scroll', ['$event'])
  onScroll(): void {
    const threshold = 200;
    const position = window.pageYOffset + window.innerHeight;
    const height = document.documentElement.scrollHeight;

    if (position > height - threshold && !this.isLoading && this.hasMoreData && !this.isSearching) {
      this.loadMoreCities();
    }
  }

  loadMoreCities(): void {
    if (this.isLoading || !this.hasMoreData) return;

    this.isLoading = true;
    this.weatherService.loadNextPage();

    // Simular verificación de más datos
    setTimeout(() => {
      if (this.allCities.length >= 30) {
        this.hasMoreData = false;
      }
    }, 1000);
  }

  onSearch(query: string): void {
    this.isSearching = true;
    this.weatherService.searchCities(query).pipe(
      switchMap(searchResults => {
        // Cargar datos del clima para los resultados de búsqueda si no los tienen
        const promises = searchResults.map(city => {
          const existingCity = this.allCities.find(c => c.id === city.id);
          if (existingCity?.weather) {
            return Promise.resolve(existingCity);
          }

          return this.weatherService.getCurrentWeatherByCoords(city.lat, city.lon)
            .toPromise()
            .then(weather => ({ ...city, weather }))
            .catch(() => ({ ...city, error: 'Error al cargar datos' }));
        });

        return Promise.all(promises);
      })
    ).subscribe(results => {
      this.filteredCities = results;
    });
  }

  onClearSearch(): void {
    this.isSearching = false;
    this.filteredCities = this.allCities;
  }

  onCardClick(cityWeather: CityWeather): void {
    this.router.navigate(['/city', cityWeather.name]);
  }

  trackByCity(index: number, city: CityWeather): number {
    return city.id;
  }

  refreshData(): void {
    this.weatherService.resetPagination();
    this.allCities = [];
    this.filteredCities = [];
    this.hasMoreData = true;
    this.isSearching = false;
    this.loadMoreCities();
  }

  scrollToTop(): void {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }
}
