import { Component, inject, OnInit } from '@angular/core';
import { AlertController, ToastController } from '@ionic/angular';
import { AuthService } from '../../../core/services/auth.service';
import { ReservationService } from '../../../core/services/reservation.service';
import { Reservation } from '../../../models/reservation.model';

@Component({
  selector: 'app-mis-reservas',
  templateUrl: './mis-reservas.page.html',
  styleUrls: ['./mis-reservas.page.scss'],
  standalone: false,
})
export class MisReservasPage implements OnInit {
  private auth = inject(AuthService);
  private reservationService = inject(ReservationService);
  private alert = inject(AlertController);
  private toast = inject(ToastController);

  allReservations: Reservation[] = [];
  reservations: Reservation[] = [];
  currentPage = 1;
  pageSize = 10;
  totalPages = 1;

  ngOnInit(): void {
    this.loadReservations();
  }

  ionViewWillEnter(): void {
    this.loadReservations();
  }

  loadReservations(): void {
    const user = this.auth.getCurrentUser();
    if (user) {
      this.allReservations = this.reservationService
        .getReservationsByCedula(user.cedula)
        .sort((a, b) => {
          const dateCompare = b.fecha.localeCompare(a.fecha);
          if (dateCompare !== 0) return dateCompare;
          return b.horaInicio.localeCompare(a.horaInicio);
        });
      this.totalPages = Math.max(1, Math.ceil(this.allReservations.length / this.pageSize));
      if (this.currentPage > this.totalPages) this.currentPage = this.totalPages;
      this.applyPage();
    }
  }

  applyPage(): void {
    const start = (this.currentPage - 1) * this.pageSize;
    this.reservations = this.allReservations.slice(start, start + this.pageSize);
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages) return;
    this.currentPage = page;
    this.applyPage();
  }

  get pages(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  async cancelReservation(res: Reservation): Promise<void> {
    const a = await this.alert.create({
      header: 'Cancelar Reserva',
      message: `¿Deseas cancelar la reserva del ${res.fecha} a las ${res.horaInicio}?`,
      buttons: [
        { text: 'No', role: 'cancel' },
        {
          text: 'Sí, cancelar',
          role: 'destructive',
          handler: () => {
            this.reservationService.cancelReservation(res.id);
            this.currentPage = 1;
            this.loadReservations();
            this.showToast('Reserva cancelada', 'warning');
          }
        }
      ]
    });
    await a.present();
  }

  confirmAttendance(res: Reservation, attending: boolean): void {
    this.reservationService.confirmAttendance(res.id, attending);
    this.loadReservations();
    if (attending) {
      this.showToast('¡Confirmado! Te esperamos.', 'success');
    } else {
      this.showToast('Reserva cancelada automáticamente.', 'warning');
    }
  }

  getEstadoClass(estado: string): string {
    const map: Record<string, string> = {
      'En Reserva': 'reserva',
      'En Sitio': 'en-sitio',
      'Completada': 'completada',
      'No se presentó': 'no-show',
      'Cancelada': 'cancelada'
    };
    return map[estado] || '';
  }

  formatDate(fecha: string): string {
    const d = new Date(fecha + 'T00:00:00');
    return d.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' });
  }

  private async showToast(message: string, color: string): Promise<void> {
    const t = await this.toast.create({ message, duration: 2000, color, position: 'bottom' });
    await t.present();
  }
}
