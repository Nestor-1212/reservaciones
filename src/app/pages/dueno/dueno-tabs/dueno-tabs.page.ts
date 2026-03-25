import { Component, inject } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-dueno-tabs',
  templateUrl: './dueno-tabs.page.html',
  styleUrls: ['./dueno-tabs.page.scss'],
  standalone: false,
})
export class DuenoTabsPage {
  private auth = inject(AuthService);

  blurActive(): void {
    (document.activeElement as HTMLElement)?.blur();
  }

  logout(): void {
    this.auth.logout();
  }
}
