import { Component, inject, OnInit } from '@angular/core';
import { ToastController } from '@ionic/angular';
import { ConfigService, TimeBlock } from '../../../core/services/config.service';
import { Config } from '../../../models/config.model';

@Component({
  selector: 'app-configuracion',
  templateUrl: './configuracion.page.html',
  styleUrls: ['./configuracion.page.scss'],
  standalone: false,
})
export class ConfiguracionPage implements OnInit {
  private configService = inject(ConfigService);
  private toast = inject(ToastController);

  config!: Config;
  blocks: TimeBlock[] = [];
  hourOptions: string[] = [];
  blockStartOptions: string[] = [];
  todayStr = new Date().toISOString().split('T')[0];

  nuevoDia = '';
  nuevaHora = { fecha: '', horaInicio: '', horaFin: '', motivo: '' };

  ngOnInit(): void {
    this.buildHourOptions();
    this.load();
  }

  ionViewWillEnter(): void { this.load(); }

  buildHourOptions(): void {
    for (let h = 6; h <= 24; h++) {
      this.hourOptions.push(`${String(h === 24 ? 0 : h).padStart(2,'0')}:00`);
    }
    // Block start options in 30-min increments 06:00–24:00
    for (let m = 6 * 60; m <= 24 * 60; m += 30) {
      this.blockStartOptions.push(this.configService.minsToHHMM(m));
    }
  }

  load(): void {
    this.config = { ...this.configService.getConfig(), horasCerradas: [...this.configService.getConfig().horasCerradas] };
    this.config.diasCerrados = [...this.configService.getConfig().diasCerrados];
    this.blocks = this.configService.getTimeBlocks();
  }

  onHorarioChange(): void {
    // Recalculate preview using a temporary service call with current config
    this.configService.saveConfig({ ...this.config });
    this.blocks = this.configService.getTimeBlocks();
  }

  setDuracion(dur: number): void {
    this.config.duracionBloque = dur;
    this.onHorarioChange();
  }

  saveHorario(): void {
    this.configService.saveConfig({ ...this.config });
    this.load();
    this.showToast('Horario guardado correctamente', 'success');
  }

  // ── Días cerrados ─────────────────────────────────────────────

  addDiaCerrado(): void {
    if (!this.nuevoDia) return;
    this.configService.addDiaCerrado(this.nuevoDia);
    this.nuevoDia = '';
    this.load();
    this.showToast('Día bloqueado', 'warning');
  }

  removeDiaCerrado(fecha: string): void {
    this.configService.removeDiaCerrado(fecha);
    this.load();
    this.showToast('Día desbloqueado', 'success');
  }

  // ── Horas cerradas ────────────────────────────────────────────

  addHoraCerrada(): void {
    const { fecha, horaInicio, horaFin, motivo } = this.nuevaHora;
    if (!fecha || !horaInicio || !horaFin) return;
    if (horaInicio >= horaFin) {
      this.showToast('La hora de inicio debe ser anterior al cierre', 'danger');
      return;
    }
    this.configService.addHoraCerrada({ fecha, horaInicio, horaFin, motivo });
    this.nuevaHora = { fecha: '', horaInicio: '', horaFin: '', motivo: '' };
    this.load();
    this.showToast('Franja horaria bloqueada', 'warning');
  }

  removeHoraCerrada(id: string): void {
    this.configService.removeHoraCerrada(id);
    this.load();
    this.showToast('Franja desbloqueada', 'success');
  }

  // ── Helpers ───────────────────────────────────────────────────

  formatFecha(fecha: string): string {
    const d = new Date(fecha + 'T00:00:00');
    return d.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  }

  private async showToast(msg: string, color: string): Promise<void> {
    const t = await this.toast.create({ message: msg, duration: 2000, color, position: 'bottom' });
    await t.present();
  }
}
