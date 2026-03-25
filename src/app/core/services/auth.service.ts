import { Injectable, inject } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Router } from '@angular/router';
import { User } from '../../models/user.model';
import { StorageService } from './storage.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private storage = inject(StorageService);
  private router = inject(Router);

  currentUser$ = new BehaviorSubject<User | null>(null);

  constructor() {
    this.seedDefaultUsers();
    const saved = this.storage.get<User>('current_user');
    if (saved) this.currentUser$.next(saved);
  }

  private seedDefaultUsers(): void {
    if (this.storage.has('users_seeded')) return;
    const defaults: User[] = [
      { cedula: '1234567890', nombre: 'Recepcionista Demo', password: 'recep123', rol: 'recepcionista', createdAt: new Date().toISOString() },
      { cedula: '0987654321', nombre: 'Dueño Demo', password: 'dueno123', rol: 'dueno', createdAt: new Date().toISOString() },
      { cedula: '1111111111', nombre: 'Cliente Demo', password: 'cliente123', rol: 'cliente', createdAt: new Date().toISOString() },
    ];
    const existing = this.storage.get<User[]>('users') || [];
    const merged = [...existing];
    for (const d of defaults) {
      if (!merged.find(u => u.cedula === d.cedula)) merged.push(d);
    }
    this.storage.set('users', merged);
    this.storage.set('users_seeded', true);
  }

  cedulaExists(cedula: string): boolean {
    const users = this.storage.get<User[]>('users') || [];
    return users.some(u => u.cedula === cedula);
  }

  login(cedula: string, password: string): User | null {
    const users = this.storage.get<User[]>('users') || [];
    const user = users.find(u => u.cedula === cedula && u.password === password);
    if (user) {
      this.currentUser$.next(user);
      this.storage.set('current_user', user);
    }
    return user || null;
  }

  register(cedula: string, nombre: string, password: string, rol: User['rol'] = 'cliente'): User {
    const users = this.storage.get<User[]>('users') || [];
    const newUser: User = { cedula, nombre, password, rol, createdAt: new Date().toISOString() };
    users.push(newUser);
    this.storage.set('users', users);
    this.currentUser$.next(newUser);
    this.storage.set('current_user', newUser);
    return newUser;
  }

  logout(): void {
    this.currentUser$.next(null);
    this.storage.remove('current_user');
    this.router.navigateByUrl('/auth');
  }

  getCurrentUser(): User | null {
    return this.currentUser$.getValue();
  }

  getUserByCedula(cedula: string): User | null {
    const users = this.storage.get<User[]>('users') || [];
    return users.find(u => u.cedula === cedula) || null;
  }

  getAllUsers(): User[] {
    return this.storage.get<User[]>('users') || [];
  }
}
