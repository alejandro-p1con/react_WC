import { Group, Match, Team, TeamStats, KnockoutMatch } from '../types';
import { calculateGroupStandings } from './matchUtils';

/**
 * Ordena los equipos de un grupo basándose en los puntos y la diferencia de goles.
 */
export function getSortedGroupTeams(group: Group, matches: Match[]): Team[] {
  const groupMatches = matches.filter((m) => m.groupId === group.id);
  const standings = calculateGroupStandings(group.teams, groupMatches);
  
  return [...group.teams].sort((a, b) => {
    const statsA = standings[a.id];
    const statsB = standings[b.id];

    if (!statsA || !statsB) return 0;

    if (statsA.pts !== statsB.pts) {
      return statsB.pts - statsA.pts;
    }
    if (statsA.dg !== statsB.dg) {
      return statsB.dg - statsA.dg;
    }
    if (statsA.gf !== statsB.gf) {
      return statsB.gf - statsA.gf;
    }
    // Desempate: orden de inicio en el array
    return group.teams.indexOf(a) - group.teams.indexOf(b);
  });
}

export interface ThirdPlacedTeamInfo {
  team: Team;
  groupId: string;
  stats: TeamStats;
}

/**
 * Obtiene y ordena los terceros clasificados de todos los grupos.
 */
export function rankThirdPlacedTeams(
  groups: Group[],
  matches: Match[]
): ThirdPlacedTeamInfo[] {
  const thirds: ThirdPlacedTeamInfo[] = [];

  groups.forEach((group) => {
    const sorted = getSortedGroupTeams(group, matches);
    const team3 = sorted[2]; // El tercero es el índice 2
    if (team3) {
      const groupMatches = matches.filter((m) => m.groupId === group.id);
      const standings = calculateGroupStandings(group.teams, groupMatches);
      thirds.push({
        team: team3,
        groupId: group.id,
        stats: standings[team3.id] || { teamId: team3.id, pj: 0, gf: 0, gc: 0, dg: 0, pts: 0 },
      });
    }
  });

  return thirds.sort((a, b) => {
    if (a.stats.pts !== b.stats.pts) {
      return b.stats.pts - a.stats.pts;
    }
    if (a.stats.dg !== b.stats.dg) {
      return b.stats.dg - a.stats.dg;
    }
    if (a.stats.gf !== b.stats.gf) {
      return b.stats.gf - a.stats.gf;
    }
    return a.groupId.localeCompare(b.groupId);
  });
}

/**
 * Asigna los 8 mejores terceros a sus respectivos emparejamientos mediante backtracking.
 */
export function assignThirdPlacedTeams(
  qualified3rds: { team: Team; groupId: string }[]
): Record<string, Team> | null {
  const slots = [
    { id: 'M75', allowed: ['A', 'B', 'C', 'D', 'F'] },
    { id: 'M78', allowed: ['C', 'D', 'F', 'G', 'H'] },
    { id: 'M79', allowed: ['C', 'E', 'F', 'H', 'I'] },
    { id: 'M80', allowed: ['E', 'H', 'I', 'J', 'K'] },
    { id: 'M81', allowed: ['A', 'E', 'H', 'I', 'J'] },
    { id: 'M82', allowed: ['B', 'E', 'F', 'I', 'J'] },
    { id: 'M85', allowed: ['E', 'F', 'G', 'I', 'J'] },
    { id: 'M88', allowed: ['D', 'E', 'I', 'J', 'L'] },
  ];

  const assignment: Record<string, Team> = {};
  const usedTeams = new Set<string>();

  function backtrack(slotIdx: number): boolean {
    if (slotIdx === slots.length) return true;
    const slot = slots[slotIdx];

    for (const item of qualified3rds) {
      if (usedTeams.has(item.team.id)) continue;
      if (slot.allowed.includes(item.groupId)) {
        usedTeams.add(item.team.id);
        assignment[slot.id] = item.team;
        if (backtrack(slotIdx + 1)) return true;
        usedTeams.delete(item.team.id);
        delete assignment[slot.id];
      }
    }
    return false;
  }

  if (backtrack(0)) return assignment;

  // Fallback seguro en caso de fallo teórico (para robustez del UI)
  const fallbackAssignment: Record<string, Team> = {};
  const fallbackUsed = new Set<string>();
  for (const slot of slots) {
    const found = qualified3rds.find(
      (item) => slot.allowed.includes(item.groupId) && !fallbackUsed.has(item.team.id)
    ) || qualified3rds.find((item) => !fallbackUsed.has(item.team.id));

    if (found) {
      fallbackUsed.add(found.team.id);
      fallbackAssignment[slot.id] = found.team;
    }
  }
  return fallbackAssignment;
}

/**
 * Inicializa la fase eliminatoria completa basada en el estado actual de los grupos.
 */
export function initializeKnockoutStage(
  groups: Group[],
  groupMatches: Match[]
): KnockoutMatch[] {
  const groupWinners: Record<string, Team> = {};
  const groupRunnersUp: Record<string, Team> = {};

  groups.forEach((g) => {
    const sorted = getSortedGroupTeams(g, groupMatches);
    if (sorted[0]) groupWinners[g.id] = sorted[0];
    if (sorted[1]) groupRunnersUp[g.id] = sorted[1];
  });

  const rankedThirds = rankThirdPlacedTeams(groups, groupMatches);
  const qualifiedThirds = rankedThirds.slice(0, 8);
  const thirdPlaceAssignment = assignThirdPlacedTeams(qualifiedThirds) || {};

  const r32Matches: KnockoutMatch[] = [
    {
      id: 'M73',
      matchNumber: 73,
      round: 'R32',
      homeTeam: groupRunnersUp['A'] || null,
      awayTeam: groupRunnersUp['B'] || null,
      homeLabel: '2º Grupo A',
      awayLabel: '2º Grupo B',
      winnerId: null,
    },
    {
      id: 'M74',
      matchNumber: 74,
      round: 'R32',
      homeTeam: groupWinners['C'] || null,
      awayTeam: groupRunnersUp['F'] || null,
      homeLabel: '1º Grupo C',
      awayLabel: '2º Grupo F',
      winnerId: null,
    },
    {
      id: 'M75',
      matchNumber: 75,
      round: 'R32',
      homeTeam: groupWinners['E'] || null,
      awayTeam: thirdPlaceAssignment['M75'] || null,
      homeLabel: '1º Grupo E',
      awayLabel: '3º Grupo A/B/C/D/F',
      winnerId: null,
    },
    {
      id: 'M76',
      matchNumber: 76,
      round: 'R32',
      homeTeam: groupWinners['F'] || null,
      awayTeam: groupRunnersUp['C'] || null,
      homeLabel: '1º Grupo F',
      awayLabel: '2º Grupo C',
      winnerId: null,
    },
    {
      id: 'M77',
      matchNumber: 77,
      round: 'R32',
      homeTeam: groupRunnersUp['E'] || null,
      awayTeam: groupRunnersUp['I'] || null,
      homeLabel: '2º Grupo E',
      awayLabel: '2º Grupo I',
      winnerId: null,
    },
    {
      id: 'M78',
      matchNumber: 78,
      round: 'R32',
      homeTeam: groupWinners['I'] || null,
      awayTeam: thirdPlaceAssignment['M78'] || null,
      homeLabel: '1º Grupo I',
      awayLabel: '3º Grupo C/D/F/G/H',
      winnerId: null,
    },
    {
      id: 'M79',
      matchNumber: 79,
      round: 'R32',
      homeTeam: groupWinners['A'] || null,
      awayTeam: thirdPlaceAssignment['M79'] || null,
      homeLabel: '1º Grupo A',
      awayLabel: '3º Grupo C/E/F/H/I',
      winnerId: null,
    },
    {
      id: 'M80',
      matchNumber: 80,
      round: 'R32',
      homeTeam: groupWinners['L'] || null,
      awayTeam: thirdPlaceAssignment['M80'] || null,
      homeLabel: '1º Grupo L',
      awayLabel: '3º Grupo E/H/I/J/K',
      winnerId: null,
    },
    {
      id: 'M81',
      matchNumber: 81,
      round: 'R32',
      homeTeam: groupWinners['G'] || null,
      awayTeam: thirdPlaceAssignment['M81'] || null,
      homeLabel: '1º Grupo G',
      awayLabel: '3º Grupo A/E/H/I/J',
      winnerId: null,
    },
    {
      id: 'M82',
      matchNumber: 82,
      round: 'R32',
      homeTeam: groupWinners['D'] || null,
      awayTeam: thirdPlaceAssignment['M82'] || null,
      homeLabel: '1º Grupo D',
      awayLabel: '3º Grupo B/E/F/I/J',
      winnerId: null,
    },
    {
      id: 'M83',
      matchNumber: 83,
      round: 'R32',
      homeTeam: groupWinners['H'] || null,
      awayTeam: groupRunnersUp['J'] || null,
      homeLabel: '1º Grupo H',
      awayLabel: '2º Grupo J',
      winnerId: null,
    },
    {
      id: 'M84',
      matchNumber: 84,
      round: 'R32',
      homeTeam: groupRunnersUp['K'] || null,
      awayTeam: groupRunnersUp['L'] || null,
      homeLabel: '2º Grupo K',
      awayLabel: '2º Grupo L',
      winnerId: null,
    },
    {
      id: 'M85',
      matchNumber: 85,
      round: 'R32',
      homeTeam: groupWinners['B'] || null,
      awayTeam: thirdPlaceAssignment['M85'] || null,
      homeLabel: '1º Grupo B',
      awayLabel: '3º Grupo E/F/G/I/J',
      winnerId: null,
    },
    {
      id: 'M86',
      matchNumber: 86,
      round: 'R32',
      homeTeam: groupRunnersUp['D'] || null,
      awayTeam: groupRunnersUp['G'] || null,
      homeLabel: '2º Grupo D',
      awayLabel: '2º Grupo G',
      winnerId: null,
    },
    {
      id: 'M87',
      matchNumber: 87,
      round: 'R32',
      homeTeam: groupWinners['J'] || null,
      awayTeam: groupRunnersUp['H'] || null,
      homeLabel: '1º Grupo J',
      awayLabel: '2º Grupo H',
      winnerId: null,
    },
    {
      id: 'M88',
      matchNumber: 88,
      round: 'R32',
      homeTeam: groupWinners['K'] || null,
      awayTeam: thirdPlaceAssignment['M88'] || null,
      homeLabel: '1º Grupo K',
      awayLabel: '3º Grupo D/E/I/J/L',
      winnerId: null,
    },
  ];

  const r16Matches: KnockoutMatch[] = [
    { id: 'M89', matchNumber: 89, round: 'R16', homeTeam: null, awayTeam: null, homeLabel: 'Ganador M73', awayLabel: 'Ganador M75', winnerId: null },
    { id: 'M90', matchNumber: 90, round: 'R16', homeTeam: null, awayTeam: null, homeLabel: 'Ganador M74', awayLabel: 'Ganador M77', winnerId: null },
    { id: 'M91', matchNumber: 91, round: 'R16', homeTeam: null, awayTeam: null, homeLabel: 'Ganador M76', awayLabel: 'Ganador M78', winnerId: null },
    { id: 'M92', matchNumber: 92, round: 'R16', homeTeam: null, awayTeam: null, homeLabel: 'Ganador M79', awayLabel: 'Ganador M80', winnerId: null },
    { id: 'M93', matchNumber: 93, round: 'R16', homeTeam: null, awayTeam: null, homeLabel: 'Ganador M83', awayLabel: 'Ganador M84', winnerId: null },
    { id: 'M94', matchNumber: 94, round: 'R16', homeTeam: null, awayTeam: null, homeLabel: 'Ganador M81', awayLabel: 'Ganador M82', winnerId: null },
    { id: 'M95', matchNumber: 95, round: 'R16', homeTeam: null, awayTeam: null, homeLabel: 'Ganador M86', awayLabel: 'Ganador M88', winnerId: null },
    { id: 'M96', matchNumber: 96, round: 'R16', homeTeam: null, awayTeam: null, homeLabel: 'Ganador M85', awayLabel: 'Ganador M87', winnerId: null },
  ];

  const qfMatches: KnockoutMatch[] = [
    { id: 'M97', matchNumber: 97, round: 'QF', homeTeam: null, awayTeam: null, homeLabel: 'Ganador M89', awayLabel: 'Ganador M90', winnerId: null },
    { id: 'M98', matchNumber: 98, round: 'QF', homeTeam: null, awayTeam: null, homeLabel: 'Ganador M93', awayLabel: 'Ganador M94', winnerId: null },
    { id: 'M99', matchNumber: 99, round: 'QF', homeTeam: null, awayTeam: null, homeLabel: 'Ganador M91', awayLabel: 'Ganador M92', winnerId: null },
    { id: 'M100', matchNumber: 100, round: 'QF', homeTeam: null, awayTeam: null, homeLabel: 'Ganador M95', awayLabel: 'Ganador M96', winnerId: null },
  ];

  const sfMatches: KnockoutMatch[] = [
    { id: 'M101', matchNumber: 101, round: 'SF', homeTeam: null, awayTeam: null, homeLabel: 'Ganador M97', awayLabel: 'Ganador M98', winnerId: null },
    { id: 'M102', matchNumber: 102, round: 'SF', homeTeam: null, awayTeam: null, homeLabel: 'Ganador M99', awayLabel: 'Ganador M100', winnerId: null },
  ];

  const finalMatches: KnockoutMatch[] = [
    { id: 'M103', matchNumber: 103, round: '3RD', homeTeam: null, awayTeam: null, homeLabel: 'Perdedor M101', awayLabel: 'Perdedor M102', winnerId: null },
    { id: 'M104', matchNumber: 104, round: 'FINAL', homeTeam: null, awayTeam: null, homeLabel: 'Ganador M101', awayLabel: 'Ganador M102', winnerId: null },
  ];

  const allMatches = [
    ...r32Matches,
    ...r16Matches,
    ...qfMatches,
    ...sfMatches,
    ...finalMatches,
  ];

  return recalculateKnockoutTeams(allMatches);
}

/**
 * Propaga los cambios del cuadro de forma recursiva hacia las siguientes fases.
 */
export function recalculateKnockoutTeams(matches: KnockoutMatch[]): KnockoutMatch[] {
  const matchMap = new Map<string, KnockoutMatch>();
  matches.forEach((m) => matchMap.set(m.id, { ...m }));

  const getWinner = (id: string): Team | null => {
    const m = matchMap.get(id);
    if (!m || !m.winnerId) return null;
    return m.homeTeam?.id === m.winnerId ? m.homeTeam : m.awayTeam;
  };

  const getLoser = (id: string): Team | null => {
    const m = matchMap.get(id);
    if (!m || !m.winnerId) return null;
    return m.homeTeam?.id === m.winnerId ? m.awayTeam : m.homeTeam;
  };

  // Dependencias para Octavos de Final (R16)
  const r16Deps: Record<string, { home: string; away: string }> = {
    M89: { home: 'M73', away: 'M75' },
    M90: { home: 'M74', away: 'M77' },
    M91: { home: 'M76', away: 'M78' },
    M92: { home: 'M79', away: 'M80' },
    M93: { home: 'M83', away: 'M84' },
    M94: { home: 'M81', away: 'M82' },
    M95: { home: 'M86', away: 'M88' },
    M96: { home: 'M85', away: 'M87' },
  };

  Object.entries(r16Deps).forEach(([id, deps]) => {
    const match = matchMap.get(id);
    if (match) {
      match.homeTeam = getWinner(deps.home);
      match.awayTeam = getWinner(deps.away);
      if (match.winnerId && match.winnerId !== match.homeTeam?.id && match.winnerId !== match.awayTeam?.id) {
        match.winnerId = null;
      }
    }
  });

  // Dependencias para Cuartos de Final (QF)
  const qfDeps: Record<string, { home: string; away: string }> = {
    M97: { home: 'M89', away: 'M90' },
    M98: { home: 'M93', away: 'M94' },
    M99: { home: 'M91', away: 'M92' },
    M100: { home: 'M95', away: 'M96' },
  };

  Object.entries(qfDeps).forEach(([id, deps]) => {
    const match = matchMap.get(id);
    if (match) {
      match.homeTeam = getWinner(deps.home);
      match.awayTeam = getWinner(deps.away);
      if (match.winnerId && match.winnerId !== match.homeTeam?.id && match.winnerId !== match.awayTeam?.id) {
        match.winnerId = null;
      }
    }
  });

  // Dependencias para Semifinales (SF)
  const sfDeps: Record<string, { home: string; away: string }> = {
    M101: { home: 'M97', away: 'M98' },
    M102: { home: 'M99', away: 'M100' },
  };

  Object.entries(sfDeps).forEach(([id, deps]) => {
    const match = matchMap.get(id);
    if (match) {
      match.homeTeam = getWinner(deps.home);
      match.awayTeam = getWinner(deps.away);
      if (match.winnerId && match.winnerId !== match.homeTeam?.id && match.winnerId !== match.awayTeam?.id) {
        match.winnerId = null;
      }
    }
  });

  // Tercer Puesto (M103)
  const m103 = matchMap.get('M103');
  if (m103) {
    m103.homeTeam = getLoser('M101');
    m103.awayTeam = getLoser('M102');
    if (m103.winnerId && m103.winnerId !== m103.homeTeam?.id && m103.winnerId !== m103.awayTeam?.id) {
      m103.winnerId = null;
    }
  }

  // Final (M104)
  const m104 = matchMap.get('M104');
  if (m104) {
    m104.homeTeam = getWinner('M101');
    m104.awayTeam = getWinner('M102');
    if (m104.winnerId && m104.winnerId !== m104.homeTeam?.id && m104.winnerId !== m104.awayTeam?.id) {
      m104.winnerId = null;
    }
  }

  return Array.from(matchMap.values());
}

/**
 * Avanza un equipo en el cuadro estableciendo el ganador de un partido.
 */
export function advanceTeamInBracket(
  matches: KnockoutMatch[],
  matchId: string,
  winnerId: string
): KnockoutMatch[] {
  const newMatches = matches.map((m) => {
    if (m.id === matchId) {
      return { ...m, winnerId };
    }
    return m;
  });

  return recalculateKnockoutTeams(newMatches);
}
