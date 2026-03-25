import { Component, inject } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-cliente-tabs',
  templateUrl: './cliente-tabs.page.html',
  styleUrls: ['./cliente-tabs.page.scss'],
  standalone: false,
})
export class ClienteTabsPage {
  private auth = inject(AuthService);

  blurActive(): void {
    (document.activeElement as HTMLElement)?.blur();
  }

  logout(): void {
    this.auth.logout();
  }
}
