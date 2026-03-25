import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { DuenoRoutingModule } from './dueno-routing.module';
import { DuenoTabsPage } from './dueno-tabs/dueno-tabs.page';

@NgModule({
  declarations: [DuenoTabsPage],
  imports: [CommonModule, IonicModule, RouterModule, DuenoRoutingModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class DuenoModule {}
