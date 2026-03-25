import { Injectable, inject } from '@angular/core';
import { StorageService } from './storage.service';
import { TableService } from './table.service';
import { Reservation } from '../../models/reservation.model';

export const TIME_BLOCKS = [
  '08:00-10:00','10:00-12:00','12:00-14:00',
  '14:00-16:00','16:00-18:00','18:00-20:00','20:00-22:00'
];
export const TOTAL_CAPACITY_PER_BLOCK = 72;

@Injectable({ providedIn: 'root' })
export class ReservationService {
  private storage = inject(StorageService);
  private tableService = inject(TableService);

  constructor() {
    this.migrateNoShow();
    this.seedMockData();
    this.seedTodayReservations();
  }

  private seedTodayReservations(): void {
    const today = new Date().toISOString().split('T')[0];
    const all = this.storage.get<Reservation[]>('reservations') || [];
    const alreadyHasToday = all.some(r => r.fecha === today && r.estado === 'En Reserva');
    if (alreadyHasToday) return;

    const nuevas: Reservation[] = [
      {
        id: `today-1-${Date.now()}`,
        cedula: '1111111111',
        nombreCliente: 'Cliente Demo',
        fecha: today,
        horaInicio: '12:00',
        horaFin: '14:00',
        cantidadPersonas: 3,
        estado: 'En Reserva',
        createdAt: new Date().toISOString(),
        confirmacionAsistencia: 'si'
      },
      {
        id: `today-2-${Date.now() + 1}`,
        cedula: '2222222222',
        nombreCliente: 'María García',
        fecha: today,
        horaInicio: '12:00',
        horaFin: '14:00',
        cantidadPersonas: 2,
        estado: 'En Reserva',
        createdAt: new Date().toISOString(),
        confirmacionAsistencia: 'pendiente'
      },
      {
        id: `today-3-${Date.now() + 2}`,
        cedula: '3333333333',
        nombreCliente: 'Carlos López',
        fecha: today,
        horaInicio: '14:00',
        horaFin: '16:00',
        cantidadPersonas: 4,
        estado: 'En Reserva',
        createdAt: new Date().toISOString(),
        confirmacionAsistencia: 'si'
      },
      {
        id: `today-4-${Date.now() + 3}`,
        cedula: '4444444444',
        nombreCliente: 'Ana Martínez',
        fecha: today,
        horaInicio: '18:00',
        horaFin: '20:00',
        cantidadPersonas: 2,
        estado: 'En Reserva',
        createdAt: new Date().toISOString(),
        confirmacionAsistencia: 'si'
      }
    ];

    this.storage.set('reservations', [...all, ...nuevas]);
  }

  private migrateNoShow(): void {
    const all = this.storage.get<Reservation[]>('reservations') || [];
    let changed = false;
    all.forEach(r => {
      if ((r.estado as string) === 'No Show') {
        (r as any).estado = 'No se presentó';
        changed = true;
      }
    });
    if (changed) this.storage.set('reservations', all);
  }

  private seedMockData(): void {
    if (this.storage.has('reservations_seeded')) return;

    const today = new Date();
    const dateStr = (offset: number) => {
      const d = new Date(today);
      d.setDate(d.getDate() + offset);
      return d.toISOString().split('T')[0];
    };

    const names = ['María García','Carlos López','Ana Martínez','Pedro Sánchez','Laura Torres',
      'José Hernández','Rosa Díaz','Miguel Rodríguez','Elena Jiménez','Luis González'];
    const cedulas = ['2222222222','3333333333','4444444444','5555555555','6666666666',
      '7777777777','8888888888','9999999999','1212121212','3434343434'];

    const blocks = [
      {start:'08:00',end:'10:00'},{start:'10:00',end:'12:00'},
      {start:'12:00',end:'14:00'},{start:'14:00',end:'16:00'},
      {start:'16:00',end:'18:00'},{start:'18:00',end:'20:00'},
      {start:'20:00',end:'22:00'}
    ];

    const reservations: Reservation[] = [];

    // 10 Completadas (past days)
    for (let i = 0; i < 10; i++) {
      const block = blocks[i % blocks.length];
      reservations.push({
        id: `res-${i+1}`,
        cedula: i < 4 ? '1111111111' : cedulas[i % cedulas.length],
        nombreCliente: i < 4 ? 'Cliente Demo' : names[i % names.length],
        fecha: dateStr(-3 + Math.floor(i / 4)),
        horaInicio: block.start,
        horaFin: block.end,
        cantidadPersonas: (i % 4) + 1,
        estado: 'Completada',
        mesaAsignada: (i % 18) + 1,
        createdAt: new Date(today.getTime() - (3 - Math.floor(i/4)) * 86400000).toISOString(),
        checkinTime: new Date().toISOString(),
        confirmacionAsistencia: 'si'
      });
    }

    // 3 No se presentó (yesterday)
    for (let i = 0; i < 3; i++) {
      const block = blocks[i];
      reservations.push({
        id: `res-ns-${i+1}`,
        cedula: cedulas[i],
        nombreCliente: names[i],
        fecha: dateStr(-1),
        horaInicio: block.start,
        horaFin: block.end,
        cantidadPersonas: 2,
        estado: 'No se presentó',
        createdAt: new Date(today.getTime() - 86400000).toISOString(),
        confirmacionAsistencia: 'pendiente'
      });
    }

    // 2 En Sitio (today)
    for (let i = 0; i < 2; i++) {
      const block = blocks[i];
      const tableNum = this.tableService.assignTable(`res-es-${i+1}`, 2);
      reservations.push({
        id: `res-es-${i+1}`,
        cedula: i === 0 ? '1111111111' : cedulas[i],
        nombreCliente: i === 0 ? 'Cliente Demo' : names[i],
        fecha: dateStr(0),
        horaInicio: block.start,
        horaFin: block.end,
        cantidadPersonas: 2,
        estado: 'En Sitio',
        mesaAsignada: tableNum || i + 1,
        createdAt: new Date().toISOString(),
        checkinTime: new Date().toISOString(),
        confirmacionAsistencia: 'si'
      });
    }

    // 5 En Reserva (today and future)
    const futureBlocks = [
      {start:'14:00',end:'16:00'},{start:'16:00',end:'18:00'},
      {start:'18:00',end:'20:00'},{start:'20:00',end:'22:00'},{start:'10:00',end:'12:00'}
    ];
    for (let i = 0; i < 5; i++) {
      const block = futureBlocks[i];
      reservations.push({
        id: `res-er-${i+1}`,
        cedula: i < 2 ? '1111111111' : cedulas[i],
        nombreCliente: i < 2 ? 'Cliente Demo' : names[i],
        fecha: dateStr(i < 3 ? 0 : i - 2),
        horaInicio: block.start,
        horaFin: block.end,
        cantidadPersonas: (i % 3) + 2,
        estado: 'En Reserva',
        createdAt: new Date().toISOString(),
        confirmacionAsistencia: undefined
      });
    }

    this.storage.set('reservations', reservations);
    this.storage.set('reservations_seeded', true);

    // Seed feedback
    this.seedFeedback(reservations.filter(r => r.estado === 'Completada').slice(0, 8));
  }

  private seedFeedback(completedRes: Reservation[]): void {
    const comments = [
      'Excelente servicio, volveremos pronto!',
      'Muy buen ambiente y comida deliciosa.',
      'El personal fue muy atento.',
      'Reservación fácil y sin problemas.',
      'La vista es preciosa, recomendado.',
      'Buena experiencia en general.',
      'La comida estuvo muy rica.',
      'Ambiente agradable y tranquilo.'
    ];
    const feedbacks = completedRes.map((r, i) => ({
      id: `fb-${i+1}`,
      cedula: r.cedula,
      nombreCliente: r.nombreCliente,
      reservaId: r.id,
      estrellas: 3 + (i % 3),
      comentario: comments[i % comments.length],
      fecha: r.fecha,
      visible: true
    }));
    this.storage.set('feedbacks', feedbacks);
  }

  getAllReservations(): Reservation[] {
    return this.storage.get<Reservation[]>('reservations') || [];
  }

  getReservationsByDate(fecha: string): Reservation[] {
    return this.getAllReservations().filter(r => r.fecha === fecha);
  }

  getReservationsByCedula(cedula: string): Reservation[] {
    return this.getAllReservations()
      .filter(r => r.cedula === cedula)
      .sort((a, b) => b.fecha.localeCompare(a.fecha));
  }

  getAvailableCapacity(fecha: string, horaInicio: string): number {
    const reservations = this.getAllReservations().filter(
      r => r.fecha === fecha && r.horaInicio === horaInicio &&
           r.estado !== 'Cancelada' && r.estado !== 'No se presentó'
    );
    const used = reservations.reduce((sum, r) => sum + r.cantidadPersonas, 0);
    return TOTAL_CAPACITY_PER_BLOCK - used;
  }

  createReservation(data: Omit<Reservation, 'id' | 'createdAt'>): Reservation {
    const reservations = this.getAllReservations();
    const newRes: Reservation = {
      ...data,
      id: `res-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    reservations.push(newRes);
    this.storage.set('reservations', reservations);
    return newRes;
  }

  checkIn(reservaId: string): void {
    const reservations = this.getAllReservations();
    const res = reservations.find(r => r.id === reservaId);
    if (res) {
      const tableNum = this.tableService.assignTable(reservaId, res.cantidadPersonas);
      res.estado = 'En Sitio';
      res.checkinTime = new Date().toISOString();
      res.mesaAsignada = tableNum || undefined;
      res.confirmacionAsistencia = 'si';
      this.storage.set('reservations', reservations);
    }
  }

  checkOut(reservaId: string): void {
    const reservations = this.getAllReservations();
    const res = reservations.find(r => r.id === reservaId);
    if (res) {
      res.estado = 'Completada';
      this.tableService.freeTable(reservaId);
      this.storage.set('reservations', reservations);
    }
  }

  cancelReservation(reservaId: string): void {
    const reservations = this.getAllReservations();
    const res = reservations.find(r => r.id === reservaId);
    if (res) {
      res.estado = 'Cancelada';
      if (res.mesaAsignada) this.tableService.freeTable(reservaId);
      this.storage.set('reservations', reservations);
    }
  }

  confirmAttendance(reservaId: string, attending: boolean): void {
    const reservations = this.getAllReservations();
    const res = reservations.find(r => r.id === reservaId);
    if (res) {
      res.confirmacionAsistencia = attending ? 'si' : 'no';
      if (!attending) res.estado = 'Cancelada';
      this.storage.set('reservations', reservations);
    }
  }

  runAutomations(): void {
    const now = new Date();
    const reservations = this.getAllReservations();
    let changed = false;

    for (const res of reservations) {
      if (res.estado === 'En Reserva') {
        const [endH, endM] = res.horaFin.split(':').map(Number);
        const [startH, startM] = res.horaInicio.split(':').map(Number);
        const resDate = new Date(res.fecha);
        resDate.setHours(endH, endM, 0, 0);
        const resStartDate = new Date(res.fecha);
        resStartDate.setHours(startH, startM, 0, 0);

        // No-show: 15 min past end time and no check-in
        const msPastEnd = now.getTime() - resDate.getTime();
        if (msPastEnd >= 15 * 60 * 1000 && !res.checkinTime) {
          res.estado = 'No se presentó';
          changed = true;
        }

        // Pre-confirmation: 10 min before block starts
        const msToStart = resStartDate.getTime() - now.getTime();
        if (msToStart <= 10 * 60 * 1000 && msToStart > 0 && !res.confirmacionAsistencia) {
          res.confirmacionAsistencia = 'pendiente';
          changed = true;
        }
      }
    }

    if (changed) this.storage.set('reservations', reservations);
  }
}
