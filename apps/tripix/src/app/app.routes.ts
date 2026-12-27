import { Routes } from '@angular/router';
import { AppLayout } from '@tripix/feature-layout';

export const routes: Routes = [
  {
    path: '',
    component: AppLayout,
    children: [
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () =>
          import('@tripix/feature-home').then((m) => m.FeatureHome),
      },
      {
        path: 'flights',
        loadComponent: () =>
          import('@tripix/feature-flights').then((m) => m.FeatureFlights),
      },
      {
        path: 'hotels',
        loadComponent: () =>
          import('@tripix/feature-hotels').then((m) => m.FeatureHotels),
      },
      {
        path: 'flight-hotel',
        loadComponent: () =>
          import('@tripix/feature-flight-hotel').then(
            (m) => m.FeatureFlightHotel,
          ),
      },
      {
        path: 'trip',
        loadComponent: () =>
          import('@tripix/feature-trip').then((m) => m.FeatureTrip),
      },
      {
        path: 'bookings',
        loadComponent: () =>
          import('@tripix/feature-bookings').then((m) => m.FeatureBookings),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
