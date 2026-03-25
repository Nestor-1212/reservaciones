import { Component, inject, OnInit } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';
import { ReservationService, TOTAL_CAPACITY_PER_BLOCK } from '../../../core/services/reservation.service';
import { TableService } from '../../../core/services/table.service';
import { Reservation } from '../../../models/reservation.model';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.page.html',
  styleUrls: ['./dashboard.page.scss'],
  standalone: false,
})
export class DashboardPage implements OnInit {
  private auth = inject(AuthService);
  private reservationService = inject(ReservationService);
  private tableService = inject(TableService);

  today = '';
  kpis = { reservasHoy: 0, ocupacionActual: 0, noShowPct: 0, clientesUnicos: 0 };
  timeline: { block: string; count: number; pct: number }[] = [];
  recentActivity: { text: string; time: string; type: string }[] = [];
  todayReservations: Reservation[] = [];

  ngOnInit(): void {
    this.today = new Date().toISOString().split('T')[0];
    this.load();
  }

  ionViewWillEnter(): void { this.load(); }

  load(): void {
    const all = this.reservationService.getAllReservations();
    const todayRes = this.reservationService.getReservationsByDate(this.today);

    // KPIs
    const enSitio = todayRes.filter(r => r.estado === 'En Sitio');
    const occupied = this.tableService.getAll().filter(t => t.estado === 'Ocupada').length;
    const noShows = todayRes.filter(r => r.estado === 'No se presentó').length;
    const totalToday = todayRes.length;

    const uniqueCedulas = new Set(all.map(r => r.cedula));

    this.kpis = {
      reservasHoy: totalToday,
      ocupacionActual: Math.round((occupied / 18) * 100),
      noShowPct: totalToday > 0 ? Math.round((noShows / totalToday) * 100) : 0,
      clientesUnicos: uniqueCedulas.size
    };

    // Timeline
    const blocks = ['08:00','10:00','12:00','14:00','16:00','18:00','20:00'];
    this.timeline = blocks.map(start => {
      const res = todayRes.filter(r => r.horaInicio === start && r.estado !== 'Cancelada' && r.estado !== 'No se presentó');
      const people = res.reduce((s, r) => s + r.cantidadPersonas, 0);
      return { block: start, count: people, pct: Math.round((people / TOTAL_CAPACITY_PER_BLOCK) * 100) };
    });

    // Recent activity
    this.recentActivity = all
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 6)
      .map(r => ({
        text: `${r.nombreCliente} — ${r.estado}`,
        time: r.fecha,
        type: r.estado
      }));

    this.todayReservations = todayRes;
  }

  logout(): void {
    this.auth.logout();
  }

  getActivityClass(type: string): string {
    const map: Record<string, string> = {
      'En Reserva': 'reserva', 'En Sitio': 'en-sitio',
      'Completada': 'completada', 'No se presentó': 'no-show', 'Cancelada': 'cancelada'
    };
    return map[type] || '';
  }

  getTodayLabel(): string {
    return new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
  }
}
