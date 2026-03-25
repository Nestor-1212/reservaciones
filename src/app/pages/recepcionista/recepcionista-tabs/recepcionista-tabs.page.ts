import { Component, inject } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-recepcionista-tabs',
  templateUrl: './recepcionista-tabs.page.html',
  styleUrls: ['./recepcionista-tabs.page.scss'],
  standalone: false,
})
export class RecepcionistaTabsPage {
  private auth = inject(AuthService);

  blurActive(): void {
    (document.activeElement as HTMLElement)?.blur();
  }

  logout(): void {
    this.auth.logout();
  }
}
