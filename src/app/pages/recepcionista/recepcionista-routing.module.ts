import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { RecepcionistaTabsPage } from './recepcionista-tabs/recepcionista-tabs.page';

const routes: Routes = [
  {
    path: 'tabs',
    component: RecepcionistaTabsPage,
    children: [
      { path: 'panel', loadChildren: () => import('./panel/panel.module').then(m => m.PanelPageModule) },
      { path: 'mesas', loadChildren: () => import('./mesas/mesas.module').then(m => m.MesasPageModule) },
      { path: 'buscar', loadChildren: () => import('./buscar/buscar.module').then(m => m.BuscarPageModule) },
      { path: 'historial', loadChildren: () => import('./historial/historial.module').then(m => m.HistorialPageModule) },
      { path: '', redirectTo: 'panel', pathMatch: 'full' }
    ]
  },
  { path: '', redirectTo: 'tabs/panel', pathMatch: 'full' }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class RecepcionistaRoutingModule {}
