export interface Team {
  id: string;
  name: string;
  code: string; // ISO 3166-1 alpha-2 lowercase for flagcdn.com
  fifaCode: string;
}

export interface Group {
  id: string;
  name: string;
  teams: Team[];
}

// Un partido entre dos equipos del mismo grupo
export interface Match {
  id: string;           // Ej: "A-mex-rsa"
  groupId: string;      // Ej: "A"
  homeTeamId: string;   // Ej: "mex"
  awayTeamId: string;   // Ej: "rsa"
  homeScore: number | null;  // null = aún no rellenado
  awayScore: number | null;
}

export interface TeamStats {
  teamId: string;
  pj: number;   // Partidos Jugados
  gf: number;   // Goles a Favor
  gc: number;   // Goles en Contra
  dg: number;   // Diferencia de Goles
  pts: number;  // Puntos
}

export type TabId = 'porra' | 'ranking' | 'calendario' | 'fase_eliminatoria';

export interface Tab {
  id: TabId;
  label: string;
  icon: string;
}

export type KnockoutRound = 'R32' | 'R16' | 'QF' | 'SF' | '3RD' | 'FINAL';

export interface KnockoutMatch {
  id: string; // e.g. "M73"
  matchNumber: number; // 73 to 104
  round: KnockoutRound;
  homeTeam: Team | null;
  awayTeam: Team | null;
  homeLabel: string; // e.g. "1º Grupo A" or "Ganador M73"
  awayLabel: string; // e.g. "2º Grupo B" or "3º Grupo C/E/F/H/I"
  winnerId: string | null;
}

