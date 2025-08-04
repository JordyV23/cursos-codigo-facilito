import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { HttpClientModule } from '@angular/common/http';
import { RouterModule } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';

// Material Modules
import { MatInputModule } from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatToolbarModule } from '@angular/material/toolbar';
import { ScrollingModule } from '@angular/cdk/scrolling';

import { AppComponent } from './app.component';
import { WeatherCardComponent } from './components/weather-card/weather-card.component';
import { SearchBarComponent } from './components/search-bar/search-bar.component';
import { ForecastListComponent } from './components/forecast-list/forecast-list.component';
import { WeatherDetailsComponent } from './components/weather-details/weather-details.component';
import { CityListComponent } from './components/city-list/city-list.component';

@NgModule({
  declarations: [
    AppComponent,
    WeatherCardComponent,
    SearchBarComponent,
    ForecastListComponent,
    WeatherDetailsComponent,
    CityListComponent
  ],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    HttpClientModule,
    ReactiveFormsModule,
    RouterModule.forRoot([
      { path: '', component: CityListComponent },
      { path: 'city/:name', component: WeatherDetailsComponent },
      { path: '**', redirectTo: '' }
    ]),
    // Material Modules
    MatInputModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatToolbarModule,
    ScrollingModule
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
