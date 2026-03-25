import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { RecepcionistaRoutingModule } from './recepcionista-routing.module';
import { RecepcionistaTabsPage } from './recepcionista-tabs/recepcionista-tabs.page';

@NgModule({
  declarations: [RecepcionistaTabsPage],
  imports: [CommonModule, IonicModule, RouterModule, RecepcionistaRoutingModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class RecepcionistaModule {}
