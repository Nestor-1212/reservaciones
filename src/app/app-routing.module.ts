import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';
import { RoleGuard } from './core/guards/role.guard';

const routes: Routes = [
  { path: '', redirectTo: 'auth', pathMatch: 'full' },
  {
    path: 'auth',
    loadChildren: () => import('./pages/auth/auth.module').then(m => m.AuthModule)
  },
  {
    path: 'cliente',
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['cliente'] },
    loadChildren: () => import('./pages/cliente/cliente.module').then(m => m.ClienteModule)
  },
  {
    path: 'recepcionista',
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['recepcionista'] },
    loadChildren: () => import('./pages/recepcionista/recepcionista.module').then(m => m.RecepcionistaModule)
  },
  {
    path: 'dueno',
    canActivate: [AuthGuard, RoleGuard],
    data: { roles: ['dueno'] },
    loadChildren: () => import('./pages/dueno/dueno.module').then(m => m.DuenoModule)
  },
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })],
  exports: [RouterModule]
})
export class AppRoutingModule {}
