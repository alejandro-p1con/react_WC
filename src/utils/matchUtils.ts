import { Match, Team, TeamStats } from '../types';

/**
 * Genera todos los partidos posibles entre los equipos de un grupo.
 * Para 4 equipos hay 6 combinaciones (4 choose 2 = 6).
 * 
 * Concepto React: Esta es una función pura (sin estado).
 * Se usa para derivar datos iniciales a partir de los equipos.
 */
export function generateGroupMatches(groupId: string, teams: Team[]): Match[] {
  const matches: Match[] = [];

  for (let i = 0; i < teams.length; i++) {
    for (let j = i + 1; j < teams.length; j++) {
      matches.push({
        id: `${groupId}-${teams[i].id}-${teams[j].id}`,
        groupId,
        homeTeamId: teams[i].id,
        awayTeamId: teams[j].id,
        homeScore: null,
        awayScore: null,
      });
    }
  }

  return matches;
}

/**
 * Calcula la clasificación (puntos, partidos jugados, diferencia de goles, etc.)
 * para todos los equipos de un grupo basándose en los resultados de los partidos.
 */
export function calculateGroupStandings(
  teams: Team[],
  matches: Match[]
): Record<string, TeamStats> {
  const standings: Record<string, TeamStats> = {};

  // Inicializar estadísticas de cada equipo
  teams.forEach((team) => {
    standings[team.id] = {
      teamId: team.id,
      pj: 0,
      gf: 0,
      gc: 0,
      dg: 0,
      pts: 0,
    };
  });

  // Calcular a partir de los partidos
  matches.forEach((match) => {
    const { homeTeamId, awayTeamId, homeScore, awayScore } = match;

    // Solo contabilizar si ambos resultados están rellenos (no son null)
    if (homeScore !== null && awayScore !== null) {
      const homeStats = standings[homeTeamId];
      const awayStats = standings[awayTeamId];

      if (homeStats && awayStats) {
        homeStats.pj += 1;
        awayStats.pj += 1;

        homeStats.gf += homeScore;
        homeStats.gc += awayScore;
        awayStats.gf += awayScore;
        awayStats.gc += homeScore;

        homeStats.dg = homeStats.gf - homeStats.gc;
        awayStats.dg = awayStats.gf - awayStats.gc;

        if (homeScore > awayScore) {
          homeStats.pts += 3;
        } else if (homeScore < awayScore) {
          awayStats.pts += 3;
        } else {
          homeStats.pts += 1;
          awayStats.pts += 1;
        }
      }
    }
  });

  return standings;
}

