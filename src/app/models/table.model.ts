export interface Table {
  id: number;
  numero: number;
  capacidad: 4;
  estado: 'Libre' | 'Ocupada';
  reservaId?: string;
}
