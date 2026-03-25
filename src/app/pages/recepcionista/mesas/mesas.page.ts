import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { AlertController, ToastController } from '@ionic/angular';
import { TableService } from '../../../core/services/table.service';
import { ReservationService } from '../../../core/services/reservation.service';
import { Table } from '../../../models/table.model';
import { Reservation } from '../../../models/reservation.model';

export interface MesaVM {
  table: Table;
  reservation: Reservation | null;
  elapsed: string;
}

@Component({
  selector: 'app-mesas',
  templateUrl: './mesas.page.html',
  styleUrls: ['./mesas.page.scss'],
  standalone: false,
})
export class MesasPage implements OnInit, OnDestroy {
  private tableService = inject(TableService);
  private reservationService = inject(ReservationService);
  private alert = inject(AlertController);
  private toast = inject(ToastController);

  mesas: MesaVM[] = [];
  libreCount = 0;
  ocupadaCount = 0;
  private interval: any;

  ngOnInit(): void {
    this.load();
    this.interval = setInterval(() => this.tick(), 60000);
  }

  ngOnDestroy(): void {
    if (this.interval) clearInterval(this.interval);
  }

  ionViewWillEnter(): void { this.load(); }

  load(): void {
    const allReservations = this.reservationService.getAllReservations();
    const tables = this.tableService.getAll();

    this.mesas = tables.map(t => {
      const res = t.reservaId
        ? allReservations.find(r => r.id === t.reservaId) || null
        : null;
      return {
        table: t,
        reservation: res,
        elapsed: res?.checkinTime ? this.calcElapsed(res.checkinTime) : ''
      };
    });

    this.libreCount = tables.filter(t => t.estado === 'Libre').length;
    this.ocupadaCount = tables.filter(t => t.estado === 'Ocupada').length;
  }

  tick(): void {
    // Actualiza solo los tiempos sin recargar todo
    this.mesas.forEach(m => {
      if (m.reservation?.checkinTime) {
        m.elapsed = this.calcElapsed(m.reservation.checkinTime);
      }
    });
  }

  calcElapsed(checkinTime: string): string {
    const diff = Math.floor((Date.now() - new Date(checkinTime).getTime()) / 1000);
    if (diff < 60) return `${diff}s`;
    const mins = Math.floor(diff / 60);
    if (mins < 60) return `${mins} min`;
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m > 0 ? `${h}h ${m}min` : `${h}h`;
  }

  async tapMesa(vm: MesaVM): Promise<void> {
    if (vm.table.estado === 'Libre') return;
    const res = vm.reservation;
    const a = await this.alert.create({
      header: `Mesa #${vm.table.numero}`,
      message: `Cliente: ${res?.nombreCliente || 'N/A'}\nPersonas: ${res?.cantidadPersonas}\nTiempo: ${vm.elapsed}\nHorario: ${res?.horaInicio} – ${res?.horaFin}`,
      buttons: [
        { text: 'Cerrar', role: 'cancel' },
        {
          text: 'Registrar Salida',
          handler: () => {
            if (res) {
              this.reservationService.checkOut(res.id);
              this.load();
              this.showToast(`Salida registrada — Mesa #${vm.table.numero} libre`, 'medium');
            }
          }
        }
      ]
    });
    await a.present();
  }

  private async showToast(msg: string, color: string): Promise<void> {
    const t = await this.toast.create({ message: msg, duration: 2500, color, position: 'bottom' });
    await t.present();
  }
}
