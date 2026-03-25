import { Component } from '@angular/core';

@Component({
  selector: 'app-recepcionista-tabs',
  templateUrl: './recepcionista-tabs.page.html',
  styleUrls: ['./recepcionista-tabs.page.scss'],
  standalone: false,
})
export class RecepcionistaTabsPage {
  blurActive(): void {
    (document.activeElement as HTMLElement)?.blur();
  }
}
