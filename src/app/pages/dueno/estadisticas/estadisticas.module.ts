import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { RouterModule, Routes } from '@angular/router';
import { EstadisticasPage } from './estadisticas.page';

const routes: Routes = [{ path: '', component: EstadisticasPage }];

@NgModule({
  declarations: [EstadisticasPage],
  imports: [CommonModule, IonicModule, RouterModule.forChild(routes)],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class EstadisticasPageModule {}
