import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { ClienteRoutingModule } from './cliente-routing.module';
import { ClienteTabsPage } from './cliente-tabs/cliente-tabs.page';

@NgModule({
  declarations: [ClienteTabsPage],
  imports: [
    CommonModule,
    IonicModule,
    RouterModule,
    ClienteRoutingModule
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class ClienteModule {}
