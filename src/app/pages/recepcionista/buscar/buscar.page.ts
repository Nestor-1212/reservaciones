import { Component, inject } from '@angular/core';
import { ToastController } from '@ionic/angular';
import { ReservationService } from '../../../core/services/reservation.service';
import { AuthService } from '../../../core/services/auth.service';
import { Reservation } from '../../../models/reservation.model';
import { User } from '../../../models/user.model';

@Component({
  selector: 'app-buscar',
  templateUrl: './buscar.page.html',
  styleUrls: ['./buscar.page.scss'],
  standalone: false,
})
export class BuscarPage {
  private reservationService = inject(ReservationService);
  private auth = inject(AuthService);
  private toast = inject(ToastController);

  searchCedula = '';
  results: Reservation[] = [];
  foundUser: User | null = null;
  hasSearched = false;
  today = new Date().toISOString().split('T')[0];

  search(): void {
    if (!this.searchCedula.trim()) return;
    this.hasSearched = true;
    this.foundUser = this.auth.getUserByCedula(this.searchCedula.trim());
    const all = this.reservationService.getReservationsByCedula(this.searchCedula.trim());
    // Today first
    this.results = [
      ...all.filter(r => r.fecha === this.today).sort((a, b) => a.horaInicio.localeCompare(b.horaInicio)),
      ...all.filter(r => r.fecha !== this.today).sort((a, b) => b.fecha.localeCompare(a.fecha))
    ];
  }

  checkIn(res: Reservation): void {
    this.reservationService.checkIn(res.id);
    this.search();
    this.showToast(`Check-in: ${res.nombreCliente}`, 'success');
  }

  checkOut(res: Reservation): void {
    this.reservationService.checkOut(res.id);
    this.search();
    this.showToast(`Check-out: ${res.nombreCliente}`, 'success');
  }

  getEstadoClass(estado: string): string {
    const map: Record<string, string> = {
      'En Reserva': 'reserva', 'En Sitio': 'en-sitio',
      'Completada': 'completada', 'No se presentó': 'no-show', 'Cancelada': 'cancelada'
    };
    return map[estado] || '';
  }

  private async showToast(msg: string, color: string): Promise<void> {
    const t = await this.toast.create({ message: msg, duration: 2000, color, position: 'bottom' });
    await t.present();
  }
}
