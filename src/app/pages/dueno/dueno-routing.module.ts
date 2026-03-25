import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DuenoTabsPage } from './dueno-tabs/dueno-tabs.page';

const routes: Routes = [
  {
    path: 'tabs',
    component: DuenoTabsPage,
    children: [
      { path: 'dashboard', loadChildren: () => import('./dashboard/dashboard.module').then(m => m.DashboardPageModule) },
      { path: 'estadisticas', loadChildren: () => import('./estadisticas/estadisticas.module').then(m => m.EstadisticasPageModule) },
      { path: 'configuracion', loadChildren: () => import('./configuracion/configuracion.module').then(m => m.ConfiguracionPageModule) },
      { path: 'lista-negra', loadChildren: () => import('./lista-negra/lista-negra.module').then(m => m.ListaNegraPageModule) },
      { path: 'moderacion', loadChildren: () => import('./moderacion/moderacion.module').then(m => m.ModeracionPageModule) },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },
  { path: '', redirectTo: 'tabs/dashboard', pathMatch: 'full' }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DuenoRoutingModule {}
