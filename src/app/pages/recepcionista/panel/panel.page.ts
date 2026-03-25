import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { AlertController, ToastController } from '@ionic/angular';
import { ReservationService } from '../../../core/services/reservation.service';
import { AuthService } from '../../../core/services/auth.service';
import { Reservation } from '../../../models/reservation.model';

@Component({
  selector: 'app-panel',
  templateUrl: './panel.page.html',
  styleUrls: ['./panel.page.scss'],
  standalone: false,
})
export class PanelPage implements OnInit, OnDestroy {
  private reservationService = inject(ReservationService);
  private auth = inject(AuthService);
  private toast = inject(ToastController);
  private alertCtrl = inject(AlertController);

  today = '';
  searchQuery = '';
  allToday: Reservation[] = [];
  filtered: Reservation[] = [];
  stats = { total: 0, enReserva: 0, enSitio: 0, completada: 0 };
  private refreshInterval: any;

  ngOnInit(): void {
    this.today = new Date().toISOString().split('T')[0];
    this.load();
    this.refreshInterval = setInterval(() => this.load(), 30000);
  }

  ngOnDestroy(): void {
    if (this.refreshInterval) clearInterval(this.refreshInterval);
  }

  ionViewWillEnter(): void {
    this.load();
  }

  load(): void {
    this.allToday = this.reservationService
      .getReservationsByDate(this.today)
      .filter(r => r.estado === 'En Reserva' || r.estado === 'En Sitio')
      .sort((a, b) => {
        const order: Record<string, number> = { 'En Reserva': 0, 'En Sitio': 1 };
        if (order[a.estado] !== order[b.estado]) return order[a.estado] - order[b.estado];
        return a.horaInicio.localeCompare(b.horaInicio);
      });

    const all = this.reservationService.getReservationsByDate(this.today);
    this.stats = {
      total: all.length,
      enReserva: all.filter(r => r.estado === 'En Reserva').length,
      enSitio: all.filter(r => r.estado === 'En Sitio').length,
      completada: all.filter(r => r.estado === 'Completada').length,
    };
    this.applyFilter();
  }

  applyFilter(): void {
    const q = this.searchQuery.trim().toLowerCase();
    if (!q) {
      this.filtered = [...this.allToday];
    } else {
      this.filtered = this.allToday.filter(r =>
        r.cedula.includes(q) || r.nombreCliente.toLowerCase().includes(q)
      );
    }
  }

  onSearchChange(): void {
    this.applyFilter();
  }

  clearSearch(): void {
    this.searchQuery = '';
    this.applyFilter();
  }

  async checkIn(res: Reservation): Promise<void> {
    this.reservationService.checkIn(res.id);
    this.load();
    const updated = this.allToday.find(r => r.id === res.id);
    const mesa = updated?.mesaAsignada ?? '—';
    this.showToast(`✅ Check-in: ${res.nombreCliente} → Mesa #${mesa}`, 'success');
  }

  async checkOut(res: Reservation): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Confirmar Salida',
      message: `¿${res.nombreCliente} se está retirando del restaurante?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Confirmar Salida',
          handler: () => {
            this.reservationService.checkOut(res.id);
            this.load();
            this.showToast(`🚪 Salida registrada para ${res.nombreCliente}`, 'medium');
          }
        }
      ]
    });
    await alert.present();
  }

  async cancelReservation(res: Reservation): Promise<void> {
    const alert = await this.alertCtrl.create({
      header: 'Cancelar Reservación',
      message: `¿Deseas cancelar la reserva de ${res.nombreCliente} a las ${res.horaInicio}?`,
      buttons: [
        { text: 'No', role: 'cancel' },
        {
          text: 'Sí, cancelar',
          role: 'destructive',
          handler: () => {
            this.reservationService.cancelReservation(res.id);
            this.load();
            this.showToast(`Reservación de ${res.nombreCliente} cancelada`, 'warning');
          }
        }
      ]
    });
    await alert.present();
  }

  getTodayLabel(): string {
    return new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
  }

  logout(): void {
    this.auth.logout();
  }

  private async showToast(msg: string, color: string): Promise<void> {
    const t = await this.toast.create({ message: msg, duration: 2500, color, position: 'bottom' });
    await t.present();
  }
}
