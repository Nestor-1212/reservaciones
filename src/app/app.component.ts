import { Component, inject, OnInit } from '@angular/core';
import { ReservationService } from './core/services/reservation.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false,
})
export class AppComponent implements OnInit {
  private reservationService = inject(ReservationService);

  ngOnInit(): void {
    setInterval(() => {
      this.reservationService.runAutomations();
    }, 60000);
  }
}
