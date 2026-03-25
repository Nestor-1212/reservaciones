import { Component, inject, OnInit } from '@angular/core';
import { ToastController } from '@ionic/angular';
import { ConfigService } from '../../../core/services/config.service';
import { AuthService } from '../../../core/services/auth.service';

interface BlacklistEntry {
  cedula: string;
  nombre: string;
}

@Component({
  selector: 'app-lista-negra',
  templateUrl: './lista-negra.page.html',
  styleUrls: ['./lista-negra.page.scss'],
  standalone: false,
})
export class ListaNegraPage implements OnInit {
  private configService = inject(ConfigService);
  private auth = inject(AuthService);
  private toast = inject(ToastController);

  entries: BlacklistEntry[] = [];
  searchCedula = '';

  ngOnInit(): void { this.load(); }
  ionViewWillEnter(): void { this.load(); }

  load(): void {
    const list = this.configService.getConfig().listaNegra;
    this.entries = list.map(cedula => {
      const user = this.auth.getUserByCedula(cedula);
      return { cedula, nombre: user?.nombre || '(Sin registro)' };
    });
  }

  addToBlacklist(): void {
    const cedula = this.searchCedula.trim();
    if (!cedula) return;
    if (this.configService.isBlacklisted(cedula)) {
      this.showToast('Esta cédula ya está en la lista negra', 'warning');
      return;
    }
    this.configService.addToBlacklist(cedula);
    this.searchCedula = '';
    this.load();
    this.showToast('Cédula agregada a la lista negra', 'danger');
  }

  removeFromBlacklist(cedula: string): void {
    this.configService.removeFromBlacklist(cedula);
    this.load();
    this.showToast('Cédula removida de la lista negra', 'success');
  }

  private async showToast(msg: string, color: string): Promise<void> {
    const t = await this.toast.create({ message: msg, duration: 2000, color, position: 'bottom' });
    await t.present();
  }
}
