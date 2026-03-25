import { Injectable, inject } from '@angular/core';
import { StorageService } from './storage.service';
import { Table } from '../../models/table.model';

@Injectable({ providedIn: 'root' })
export class TableService {
  private storage = inject(StorageService);

  constructor() {
    this.initTables();
  }

  private initTables(): void {
    if (this.storage.has('tables')) return;
    const tables: Table[] = Array.from({ length: 18 }, (_, i) => ({
      id: i + 1,
      numero: i + 1,
      capacidad: 4,
      estado: 'Libre' as const,
    }));
    this.storage.set('tables', tables);
  }

  getAll(): Table[] {
    return this.storage.get<Table[]>('tables') || [];
  }

  getAvailableTables(): Table[] {
    return this.getAll().filter(t => t.estado === 'Libre');
  }

  assignTable(reservaId: string, cantPersonas: number): number | null {
    const tables = this.getAll();
    const available = tables.find(t => t.estado === 'Libre');
    if (!available) return null;
    available.estado = 'Ocupada';
    available.reservaId = reservaId;
    this.storage.set('tables', tables);
    return available.numero;
  }

  freeTable(reservaId: string): void {
    const tables = this.getAll();
    const table = tables.find(t => t.reservaId === reservaId);
    if (table) {
      table.estado = 'Libre';
      table.reservaId = undefined;
      this.storage.set('tables', tables);
    }
  }

  forceCheckoutTable(tableId: number): void {
    const tables = this.getAll();
    const table = tables.find(t => t.id === tableId);
    if (table) {
      table.estado = 'Libre';
      table.reservaId = undefined;
      this.storage.set('tables', tables);
    }
  }
}
