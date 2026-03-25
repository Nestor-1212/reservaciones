import { Component, inject, OnInit } from '@angular/core';
import { ReservationService } from '../../../core/services/reservation.service';
import { Reservation } from '../../../models/reservation.model';

@Component({
  selector: 'app-historial',
  templateUrl: './historial.page.html',
  styleUrls: ['./historial.page.scss'],
  standalone: false,
})
export class HistorialPage implements OnInit {
  private reservationService = inject(ReservationService);

  all: Reservation[] = [];
  filtered: Reservation[] = [];
  filterFecha = '';
  filterEstado = '';
  stats = { total: 0, enReserva: 0, enSitio: 0, completada: 0, noShow: 0, cancelada: 0 };

  ngOnInit(): void { this.load(); }
  ionViewWillEnter(): void { this.load(); }

  load(): void {
    this.all = this.reservationService.getAllReservations()
      .sort((a, b) => b.fecha.localeCompare(a.fecha) || b.horaInicio.localeCompare(a.horaInicio));
    this.applyFilters();
    this.calcStats();
  }

  applyFilters(): void {
    this.filtered = this.all.filter(r => {
      if (this.filterFecha && r.fecha !== this.filterFecha) return false;
      if (this.filterEstado && r.estado !== this.filterEstado) return false;
      return true;
    });
  }

  calcStats(): void {
    this.stats = {
      total: this.all.length,
      enReserva: this.all.filter(r => r.estado === 'En Reserva').length,
      enSitio: this.all.filter(r => r.estado === 'En Sitio').length,
      completada: this.all.filter(r => r.estado === 'Completada').length,
      noShow: this.all.filter(r => r.estado === 'No se presentó').length,
      cancelada: this.all.filter(r => r.estado === 'Cancelada').length,
    };
  }

  clearFilters(): void {
    this.filterFecha = '';
    this.filterEstado = '';
    this.applyFilters();
  }

  getEstadoClass(estado: string): string {
    const map: Record<string, string> = {
      'En Reserva': 'reserva', 'En Sitio': 'en-sitio',
      'Completada': 'completada', 'No se presentó': 'no-show', 'Cancelada': 'cancelada'
    };
    return map[estado] || '';
  }
}
