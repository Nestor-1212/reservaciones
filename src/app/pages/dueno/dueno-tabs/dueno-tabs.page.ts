import { Component } from '@angular/core';

@Component({
  selector: 'app-dueno-tabs',
  templateUrl: './dueno-tabs.page.html',
  styleUrls: ['./dueno-tabs.page.scss'],
  standalone: false,
})
export class DuenoTabsPage {
  blurActive(): void {
    (document.activeElement as HTMLElement)?.blur();
  }
}
