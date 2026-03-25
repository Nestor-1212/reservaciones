import { Component, inject, OnInit } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';
import { ReservationService } from '../../../core/services/reservation.service';
import { StorageService } from '../../../core/services/storage.service';
import { User } from '../../../models/user.model';
import { Feedback } from '../../../models/feedback.model';

@Component({
  selector: 'app-perfil',
  templateUrl: './perfil.page.html',
  styleUrls: ['./perfil.page.scss'],
  standalone: false,
})
export class PerfilPage implements OnInit {
  private auth = inject(AuthService);
  private reservationService = inject(ReservationService);
  private storage = inject(StorageService);

  user: User | null = null;
  totalReservas = 0;
  totalAsistencias = 0;
  avgRating = 0;

  ngOnInit(): void {
    this.load();
  }

  ionViewWillEnter(): void {
    this.load();
  }

  load(): void {
    this.user = this.auth.getCurrentUser();
    if (!this.user) return;

    const reservas = this.reservationService.getReservationsByCedula(this.user.cedula);
    this.totalReservas = reservas.length;
    this.totalAsistencias = reservas.filter(r => r.estado === 'Completada' || r.estado === 'En Sitio').length;

    const feedbacks = (this.storage.get<Feedback[]>('feedbacks') || [])
      .filter(f => f.cedula === this.user!.cedula);
    this.avgRating = feedbacks.length > 0
      ? Math.round((feedbacks.reduce((s, f) => s + f.estrellas, 0) / feedbacks.length) * 10) / 10
      : 0;
  }

  logout(): void {
    this.auth.logout();
  }

  getRolLabel(rol: string): string {
    const map: Record<string, string> = { cliente: 'Cliente', recepcionista: 'Recepcionista', dueno: 'Dueño' };
    return map[rol] || rol;
  }
}
