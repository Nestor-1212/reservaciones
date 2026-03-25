import { Injectable, inject } from '@angular/core';
import { StorageService } from './storage.service';
import { Config, HoraCerrada } from '../../models/config.model';

export interface TimeBlock {
  start: string;  // 'HH:MM'
  end: string;    // 'HH:MM'
  label: string;  // 'HH:MM – HH:MM'
}

@Injectable({ providedIn: 'root' })
export class ConfigService {
  private storage = inject(StorageService);

  constructor() {
    if (!this.storage.has('config')) {
      this.storage.set<Config>('config', this.defaultConfig());
    } else {
      // Migrate old config to add new fields if missing
      const cfg = this.storage.get<any>('config') || {};
      if (cfg.duracionBloque === undefined) cfg.duracionBloque = 2;
      if (!cfg.diasCerrados) cfg.diasCerrados = [];
      if (!cfg.horasCerradas) cfg.horasCerradas = [];
      this.storage.set('config', cfg);
    }
    this.seedBlacklist();
  }

  private defaultConfig(): Config {
    return {
      horarioInicio: '08:00',
      horarioFin: '22:00',
      duracionBloque: 2,
      diasCerrados: [],
      horasCerradas: [],
      listaNegra: [],
    };
  }

  private seedBlacklist(): void {
    const config = this.getConfig();
    if (config.listaNegra.length > 0) return;
    config.listaNegra = ['5555555555','6666666666','7777777777','8888888888','9999999999'];
    this.saveConfig(config);
  }

  getConfig(): Config {
    return this.storage.get<Config>('config') || this.defaultConfig();
  }

  saveConfig(config: Config): void {
    this.storage.set('config', config);
  }

  // ── Horario ──────────────────────────────────────────────────

  isOpenNow(): boolean {
    const config = this.getConfig();
    const today = new Date().toISOString().split('T')[0];
    if (this.isDayClosed(today)) return false;
    const now = new Date();
    const cur = now.getHours() * 60 + now.getMinutes();
    const [sh, sm] = config.horarioInicio.split(':').map(Number);
    const [eh, em] = config.horarioFin.split(':').map(Number);
    return cur >= sh * 60 + sm && cur < eh * 60 + em;
  }

  // ── Bloques dinámicos ─────────────────────────────────────────

  /** Genera todos los bloques del día según duracion configurada */
  getCurrentBlocks(): string[] {
    return this.buildBlocks().map(b => `${b.start}-${b.end}`);
  }

  getTimeBlocks(): TimeBlock[] {
    return this.buildBlocks();
  }

  private buildBlocks(): TimeBlock[] {
    const cfg = this.getConfig();
    const [startH, startM] = cfg.horarioInicio.split(':').map(Number);
    const [endH, endM] = cfg.horarioFin.split(':').map(Number);
    const startMins = startH * 60 + startM;
    const endMins = endH * 60 + endM;
    const durMins = Math.round(cfg.duracionBloque * 60);
    const blocks: TimeBlock[] = [];
    for (let m = startMins; m + durMins <= endMins; m += durMins) {
      blocks.push({
        start: this.minsToHHMM(m),
        end: this.minsToHHMM(m + durMins),
        label: `${this.minsToHHMM(m)} – ${this.minsToHHMM(m + durMins)}`
      });
    }
    return blocks;
  }

  minsToHHMM(mins: number): string {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`;
  }

  // ── Días cerrados ─────────────────────────────────────────────

  isDayClosed(fecha: string): boolean {
    return this.getConfig().diasCerrados.includes(fecha);
  }

  addDiaCerrado(fecha: string): void {
    const cfg = this.getConfig();
    if (!cfg.diasCerrados.includes(fecha)) {
      cfg.diasCerrados.push(fecha);
      cfg.diasCerrados.sort();
      this.saveConfig(cfg);
    }
  }

  removeDiaCerrado(fecha: string): void {
    const cfg = this.getConfig();
    cfg.diasCerrados = cfg.diasCerrados.filter(d => d !== fecha);
    this.saveConfig(cfg);
  }

  // ── Horas cerradas ────────────────────────────────────────────

  getHorasCerradasForDate(fecha: string): HoraCerrada[] {
    return this.getConfig().horasCerradas.filter(h => h.fecha === fecha);
  }

  isBlockClosed(fecha: string, blockStart: string): boolean {
    if (this.isDayClosed(fecha)) return true;
    const cfg = this.getConfig();
    const bStartMins = this.hhmm2mins(blockStart);
    return cfg.horasCerradas.some(h => {
      if (h.fecha !== fecha) return false;
      const cStart = this.hhmm2mins(h.horaInicio);
      const cEnd   = this.hhmm2mins(h.horaFin);
      return bStartMins >= cStart && bStartMins < cEnd;
    });
  }

  addHoraCerrada(h: Omit<HoraCerrada, 'id'>): void {
    const cfg = this.getConfig();
    cfg.horasCerradas.push({ ...h, id: Date.now().toString() });
    this.saveConfig(cfg);
  }

  removeHoraCerrada(id: string): void {
    const cfg = this.getConfig();
    cfg.horasCerradas = cfg.horasCerradas.filter(h => h.id !== id);
    this.saveConfig(cfg);
  }

  private hhmm2mins(hhmm: string): number {
    const [h, m] = hhmm.split(':').map(Number);
    return h * 60 + m;
  }

  // ── Lista negra ───────────────────────────────────────────────

  addToBlacklist(cedula: string): void {
    const cfg = this.getConfig();
    if (!cfg.listaNegra.includes(cedula)) {
      cfg.listaNegra.push(cedula);
      this.saveConfig(cfg);
    }
  }

  removeFromBlacklist(cedula: string): void {
    const cfg = this.getConfig();
    cfg.listaNegra = cfg.listaNegra.filter(c => c !== cedula);
    this.saveConfig(cfg);
  }

  isBlacklisted(cedula: string): boolean {
    return this.getConfig().listaNegra.includes(cedula);
  }
}
