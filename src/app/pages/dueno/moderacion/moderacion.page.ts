import { Component, inject, OnInit } from '@angular/core';
import { ToastController } from '@ionic/angular';
import { StorageService } from '../../../core/services/storage.service';
import { Feedback } from '../../../models/feedback.model';

@Component({
  selector: 'app-moderacion',
  templateUrl: './moderacion.page.html',
  styleUrls: ['./moderacion.page.scss'],
  standalone: false,
})
export class ModeracionPage implements OnInit {
  private storage = inject(StorageService);
  private toast = inject(ToastController);

  feedbacks: Feedback[] = [];
  avgRating = 0;

  ngOnInit(): void { this.load(); }
  ionViewWillEnter(): void { this.load(); }

  load(): void {
    this.feedbacks = (this.storage.get<Feedback[]>('feedbacks') || [])
      .sort((a, b) => b.fecha.localeCompare(a.fecha));
    const visible = this.feedbacks.filter(f => f.visible);
    this.avgRating = visible.length > 0
      ? Math.round((visible.reduce((s, f) => s + f.estrellas, 0) / visible.length) * 10) / 10
      : 0;
  }

  toggleVisibility(fb: Feedback): void {
    const all = this.storage.get<Feedback[]>('feedbacks') || [];
    const idx = all.findIndex(f => f.id === fb.id);
    if (idx >= 0) {
      all[idx].visible = !all[idx].visible;
      this.storage.set('feedbacks', all);
      fb.visible = !fb.visible;
      this.load();
      this.showToast(fb.visible ? 'Reseña visible' : 'Reseña ocultada', 'success');
    }
  }

  starsArray(n: number): number[] {
    return Array.from({ length: 5 }, (_, i) => i + 1);
  }

  formatDate(fecha: string): string {
    return new Date(fecha + 'T00:00:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  private async showToast(msg: string, color: string): Promise<void> {
    const t = await this.toast.create({ message: msg, duration: 2000, color, position: 'bottom' });
    await t.present();
  }
}
