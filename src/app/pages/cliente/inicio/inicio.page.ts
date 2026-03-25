import { Component, inject, OnInit } from '@angular/core';
import { ToastController } from '@ionic/angular';
import { AuthService } from '../../../core/services/auth.service';
import { ReservationService } from '../../../core/services/reservation.service';
import { ConfigService } from '../../../core/services/config.service';
import { User } from '../../../models/user.model';

@Component({
  selector: 'app-inicio',
  templateUrl: './inicio.page.html',
  styleUrls: ['./inicio.page.scss'],
  standalone: false,
})
export class InicioPage implements OnInit {
  private auth = inject(AuthService);
  private reservationService = inject(ReservationService);
  private configService = inject(ConfigService);
  private toast = inject(ToastController);

  user: User | null = null;
  isOpen = false;
  currentTime = '';

  showModal = false;
  currentStep = 1;

  selectedDate = '';
  selectedPersonas = 2;
  selectedBlock = '';

  availableDates: { label: string; value: string; cerrado: boolean }[] = [];
  timeBlocks: { label: string; start: string; end: string; available: number; isFull: boolean; bloqueado: boolean }[] = [];

  ngOnInit(): void {
    this.user = this.auth.getCurrentUser();
    this.isOpen = this.configService.isOpenNow();
    this.updateTime();
    setInterval(() => {
      this.isOpen = this.configService.isOpenNow();
      this.updateTime();
    }, 30000);
    this.buildAvailableDates();
  }

  updateTime(): void {
    const now = new Date();
    this.currentTime = now.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
  }

  buildAvailableDates(): void {
    const today = new Date();
    this.availableDates = [];
    for (let i = 0; i <= 5; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() + i);
      const value = d.toISOString().split('T')[0];
      const label = d.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
      const cerrado = this.configService.isDayClosed(value);
      this.availableDates.push({
        label: label.charAt(0).toUpperCase() + label.slice(1),
        value,
        cerrado
      });
    }
  }

  openModal(): void {
    if (this.configService.isBlacklisted(this.user?.cedula || '')) {
      this.showToast('Tu cuenta está bloqueada para hacer reservas.', 'danger');
      return;
    }
    this.buildAvailableDates();
    this.currentStep = 1;
    // Select first non-closed date
    const firstOpen = this.availableDates.find(d => !d.cerrado);
    this.selectedDate = firstOpen?.value || this.availableDates[0]?.value || '';
    this.selectedPersonas = 2;
    this.selectedBlock = '';
    this.showModal = true;
  }

  closeModal(): void { this.showModal = false; }

  nextStep(): void {
    if (this.currentStep === 1 && !this.selectedDate) return;
    if (this.currentStep === 2) this.buildTimeBlocks();
    if (this.currentStep === 3 && !this.selectedBlock) return;
    this.currentStep++;
  }

  prevStep(): void {
    if (this.currentStep > 1) this.currentStep--;
  }

  buildTimeBlocks(): void {
    const blocks = this.configService.getTimeBlocks();
    const capacity = 18 * 4; // 72 per block
    this.timeBlocks = blocks.map(b => {
      const available = this.reservationService.getAvailableCapacity(this.selectedDate, b.start);
      const bloqueado = this.configService.isBlockClosed(this.selectedDate, b.start);
      return {
        label: b.label,
        start: b.start,
        end: b.end,
        available,
        isFull: available < this.selectedPersonas || bloqueado,
        bloqueado
      };
    });
  }

  selectBlock(block: { isFull: boolean; bloqueado: boolean; start: string }): void {
    if (block.isFull || block.bloqueado) return;
    this.selectedBlock = block.start;
  }

  getSelectedBlockEnd(): string {
    return this.timeBlocks.find(b => b.start === this.selectedBlock)?.end || '';
  }

  getCapacityPercent(available: number): number {
    return Math.round((1 - available / 72) * 100);
  }

  confirmReservation(): void {
    if (!this.user || !this.selectedDate || !this.selectedBlock) return;
    const block = this.timeBlocks.find(b => b.start === this.selectedBlock);

    this.reservationService.createReservation({
      cedula: this.user.cedula,
      nombreCliente: this.user.nombre,
      fecha: this.selectedDate,
      horaInicio: this.selectedBlock,
      horaFin: block?.end || '',
      cantidadPersonas: this.selectedPersonas,
      estado: 'En Reserva',
      confirmacionAsistencia: undefined
    });

    this.closeModal();
    this.showToast('¡Reserva confirmada! Te esperamos.', 'success');
  }

  getSelectedDateLabel(): string {
    return this.availableDates.find(d => d.value === this.selectedDate)?.label || this.selectedDate;
  }

  private async showToast(message: string, color: string): Promise<void> {
    const t = await this.toast.create({ message, duration: 2500, color, position: 'bottom' });
    await t.present();
  }
}
