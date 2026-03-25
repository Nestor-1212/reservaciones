export interface HoraCerrada {
  id: string;
  fecha: string;       // YYYY-MM-DD
  horaInicio: string;  // 'HH:MM'
  horaFin: string;     // 'HH:MM'
  motivo: string;
}

export interface Config {
  horarioInicio: string;   // '08:00'
  horarioFin: string;      // '22:00'
  duracionBloque: number;  // 1 | 1.5 | 2 hours
  diasCerrados: string[];  // ['YYYY-MM-DD']
  horasCerradas: HoraCerrada[];
  listaNegra: string[];
}
