export interface Reservation {
  id: string;
  cedula: string;
  nombreCliente: string;
  fecha: string; // YYYY-MM-DD
  horaInicio: string; // '08:00'
  horaFin: string;   // '10:00'
  cantidadPersonas: number;
  estado: 'En Reserva' | 'En Sitio' | 'Completada' | 'No se presentó' | 'Cancelada';
  mesaAsignada?: number;
  createdAt: string;
  checkinTime?: string;
  confirmacionAsistencia?: 'pendiente' | 'si' | 'no';
}
