import { Component } from '@angular/core';

@Component({
  selector: 'app-cliente-tabs',
  templateUrl: './cliente-tabs.page.html',
  styleUrls: ['./cliente-tabs.page.scss'],
  standalone: false,
})
export class ClienteTabsPage {
  blurActive(): void {
    (document.activeElement as HTMLElement)?.blur();
  }
}
