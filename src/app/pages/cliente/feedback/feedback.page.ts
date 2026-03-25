import { Component, inject, OnInit } from '@angular/core';
import { ToastController } from '@ionic/angular';
import { AuthService } from '../../../core/services/auth.service';
import { ReservationService } from '../../../core/services/reservation.service';
import { StorageService } from '../../../core/services/storage.service';
import { Reservation } from '../../../models/reservation.model';
import { Feedback } from '../../../models/feedback.model';

@Component({
  selector: 'app-feedback',
  templateUrl: './feedback.page.html',
  styleUrls: ['./feedback.page.scss'],
  standalone: false,
})
export class FeedbackPage implements OnInit {
  private auth = inject(AuthService);
  private reservationService = inject(ReservationService);
  private storage = inject(StorageService);
  private toast = inject(ToastController);

  pendingReservations: Reservation[] = [];
  myFeedbacks: Feedback[] = [];
  ratingMap: Record<string, number> = {};
  commentMap: Record<string, string> = {};

  ngOnInit(): void {
    this.load();
  }

  ionViewWillEnter(): void {
    this.load();
  }

  load(): void {
    const user = this.auth.getCurrentUser();
    if (!user) return;

    const feedbacks = this.storage.get<Feedback[]>('feedbacks') || [];
    const myFbIds = new Set(feedbacks.filter(f => f.cedula === user.cedula).map(f => f.reservaId));

    const completedRes = this.reservationService.getReservationsByCedula(user.cedula)
      .filter(r => r.estado === 'Completada');

    this.pendingReservations = completedRes.filter(r => !myFbIds.has(r.id));
    this.myFeedbacks = feedbacks
      .filter(f => f.cedula === user.cedula)
      .sort((a, b) => b.fecha.localeCompare(a.fecha));
  }

  setRating(reservaId: string, stars: number): void {
    this.ratingMap[reservaId] = stars;
  }

  getRating(reservaId: string): number {
    return this.ratingMap[reservaId] || 0;
  }

  submitFeedback(res: Reservation): void {
    const user = this.auth.getCurrentUser();
    if (!user) return;
    const stars = this.ratingMap[res.id];
    if (!stars) {
      this.showToast('Selecciona una calificación', 'warning');
      return;
    }

    const feedbacks = this.storage.get<Feedback[]>('feedbacks') || [];
    const newFb: Feedback = {
      id: `fb-${Date.now()}`,
      cedula: user.cedula,
      nombreCliente: user.nombre,
      reservaId: res.id,
      estrellas: stars,
      comentario: this.commentMap[res.id] || '',
      fecha: new Date().toISOString().split('T')[0],
      visible: true
    };
    feedbacks.push(newFb);
    this.storage.set('feedbacks', feedbacks);
    this.showToast('¡Gracias por tu feedback!', 'success');
    this.load();
  }

  starsArray(n: number): number[] {
    return Array.from({ length: 5 }, (_, i) => i + 1);
  }

  formatDate(fecha: string): string {
    const d = new Date(fecha + 'T00:00:00');
    return d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  private async showToast(message: string, color: string): Promise<void> {
    const t = await this.toast.create({ message, duration: 2000, color, position: 'bottom' });
    await t.present();
  }
}
