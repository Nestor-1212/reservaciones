import { Component, inject, OnInit, AfterViewInit, OnDestroy } from '@angular/core';
import { ReservationService } from '../../../core/services/reservation.service';

interface EstadoStat {
  label: string; count: number; pct: number;
  color: string; bg: string; icon: string;
}

interface HorarioStat {
  label: string; count: number; pct: number; isTop: boolean;
}

@Component({
  selector: 'app-estadisticas',
  templateUrl: './estadisticas.page.html',
  styleUrls: ['./estadisticas.page.scss'],
  standalone: false,
})
export class EstadisticasPage implements OnInit, AfterViewInit, OnDestroy {
  private reservationService = inject(ReservationService);

  top5: { nombre: string; cedula: string; count: number }[] = [];
  personasByDay: { date: string; personas: number }[] = [];
  estadoStats: EstadoStat[] = [];
  horarioStats: HorarioStat[] = [];
  private maxPersonas = 1;

  ngOnInit(): void { this.prepareData(); }
  ionViewWillEnter(): void { this.prepareData(); }
  ngAfterViewInit(): void {}
  ngOnDestroy(): void {}

  prepareData(): void {
    const all = this.reservationService.getAllReservations();
    const total = all.length || 1;

    // Estados
    const estadoConfig: { key: string; label: string; color: string; bg: string; icon: string }[] = [
      { key: 'Completada',       label: 'Completadas',      color: '#22C55E', bg: '#DCFCE7', icon: 'checkmark-circle-outline' },
      { key: 'En Reserva',       label: 'En Reserva',       color: '#EAB308', bg: '#FEF9C3', icon: 'calendar-outline' },
      { key: 'En Sitio',         label: 'En Sitio',         color: '#3B82F6', bg: '#DBEAFE', icon: 'restaurant-outline' },
      { key: 'No se presentó',   label: 'No se presentó',   color: '#EF4444', bg: '#FEE2E2', icon: 'close-circle-outline' },
      { key: 'Cancelada',        label: 'Canceladas',       color: '#94A3B8', bg: '#F1F5F9', icon: 'ban-outline' },
    ];
    this.estadoStats = estadoConfig.map(e => {
      const count = all.filter(r => r.estado === e.key).length;
      return { label: e.label, count, pct: Math.round((count / total) * 100), color: e.color, bg: e.bg, icon: e.icon };
    });

    // Horarios
    const blocks = [
      { start: '08:00', label: '08:00 – 10:00' },
      { start: '10:00', label: '10:00 – 12:00' },
      { start: '12:00', label: '12:00 – 14:00' },
      { start: '14:00', label: '14:00 – 16:00' },
      { start: '16:00', label: '16:00 – 18:00' },
      { start: '18:00', label: '18:00 – 20:00' },
      { start: '20:00', label: '20:00 – 22:00' },
    ];
    const horarioCounts = blocks.map(b => all.filter(r => r.horaInicio === b.start && r.estado !== 'Cancelada').length);
    const maxH = Math.max(...horarioCounts, 1);
    const topH = Math.max(...horarioCounts);
    this.horarioStats = blocks.map((b, i) => ({
      label: b.label,
      count: horarioCounts[i],
      pct: Math.round((horarioCounts[i] / maxH) * 100),
      isTop: horarioCounts[i] === topH && topH > 0
    }));

    // Top 5
    const counts: Record<string, { nombre: string; count: number }> = {};
    for (const r of all) {
      if (!counts[r.cedula]) counts[r.cedula] = { nombre: r.nombreCliente, count: 0 };
      counts[r.cedula].count++;
    }
    this.top5 = Object.entries(counts)
      .map(([cedula, v]) => ({ cedula, nombre: v.nombre, count: v.count }))
      .sort((a, b) => b.count - a.count).slice(0, 5);

    // Personas by day
    const today = new Date();
    this.personasByDay = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(today);
      d.setDate(d.getDate() - (6 - i));
      const dateStr = d.toISOString().split('T')[0];
      const personas = all.filter(r => r.fecha === dateStr && r.estado !== 'Cancelada' && r.estado !== 'No se presentó')
        .reduce((s, r) => s + r.cantidadPersonas, 0);
      return { date: d.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric' }), personas };
    });
    this.maxPersonas = Math.max(...this.personasByDay.map(p => p.personas), 1);
  }

  getPersonasPct(personas: number): number {
    return Math.round((personas / this.maxPersonas) * 100);
  }

}
