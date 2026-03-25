export interface User {
  cedula: string;
  nombre: string;
  password: string;
  rol: 'cliente' | 'recepcionista' | 'dueno';
  createdAt: string;
  bloqueado?: boolean;
}
