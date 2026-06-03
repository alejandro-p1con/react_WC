import { useState, useRef } from 'react';
import './GroupsView.css';
import { Group, Match, KnockoutMatch } from '../types';
import { initialGroups } from '../data/groups';
import { generateGroupMatches, calculateGroupStandings } from '../utils/matchUtils';
import { initializeKnockoutStage, advanceTeamInBracket } from '../utils/knockoutUtils';
import GroupCard from './GroupCard';
import GroupMatches from './GroupMatches';
import KnockoutBracket from './KnockoutBracket';

/**
 * CONCEPTO REACT: Estado levantado (Lifting State Up)
 *
 * Tanto GroupCard como GroupMatches necesitan acceder a los datos.
 * Por eso el estado (groups + matches) vive aquí en GroupsView,
 * que es el "padre común" de ambos componentes.
 *
 * En UI5 sería como tener el JSONModel en el Component.js
 * y que las views hijas accedan al mismo modelo.
 */

// Generar los partidos iniciales para todos los grupos
function initializeMatches(groups: Group[]): Match[] {
  return groups.flatMap((group) =>
    generateGroupMatches(group.id, group.teams)
  );
}

function GroupsView() {
  const [groups, setGroups] = useState<Group[]>(initialGroups);
  const [matches, setMatches] = useState<Match[]>(() => initializeMatches(initialGroups));
  const [knockoutMatches, setKnockoutMatches] = useState<KnockoutMatch[] | null>(null);
  const bracketRef = useRef<HTMLDivElement | null>(null);

  const handleReorder = (groupId: string, draggedTeamId: string, targetTeamId: string) => {
    setGroups((prev) =>
      prev.map((g) => {
        if (g.id !== groupId) return g;
        const newTeams = [...g.teams];
        const dragIdx = newTeams.findIndex((t) => t.id === draggedTeamId);
        if (dragIdx === -1) return g;
        const [draggedTeam] = newTeams.splice(dragIdx, 1);
        const targetIdx = newTeams.findIndex((t) => t.id === targetTeamId);
        if (targetIdx === -1) {
          newTeams.push(draggedTeam);
        } else {
          newTeams.splice(targetIdx, 0, draggedTeam);
        }
        return { ...g, teams: newTeams };
      })
    );
  };

  // Callback que recibe GroupMatches cuando el usuario escribe un resultado
  const handleScoreChange = (matchId: string, side: 'home' | 'away', score: number | null) => {
    setMatches((prev) =>
      prev.map((m) => {
        if (m.id !== matchId) return m;
        return {
          ...m,
          [side === 'home' ? 'homeScore' : 'awayScore']: score,
        };
      })
    );
  };

  const handleGenerateBracket = () => {
    const initialKo = initializeKnockoutStage(groups, matches);
    setKnockoutMatches(initialKo);
    setTimeout(() => {
      bracketRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const handleSelectWinner = (matchId: string, winnerId: string) => {
    if (!knockoutMatches) return;
    const updated = advanceTeamInBracket(knockoutMatches, matchId, winnerId);
    setKnockoutMatches(updated);
  };

  return (
    <div className="groups-view">
      <div className="groups-view__intro">
        <p className="groups-view__intro-text">
          Arrastra los equipos para ordenarlos según tu predicción
          y rellena los <strong>resultados</strong> de cada partido.
        </p>
      </div>

      <div className="groups-view__list">
        {groups.map((group, index) => {
          // Filtrar los partidos de este grupo
          const groupMatches = matches.filter((m) => m.groupId === group.id);

          // Calcular la clasificación actual basada en los partidos
          const standings = calculateGroupStandings(group.teams, groupMatches);

          // Ordenar los equipos basándose en puntos (PTS), diferencia de goles (DG)
          // y usar el orden base (el array en el estado) como criterio de desempate
          const sortedTeams = [...group.teams].sort((a, b) => {
            const statsA = standings[a.id];
            const statsB = standings[b.id];

            if (statsA.pts !== statsB.pts) {
              return statsB.pts - statsA.pts;
            }
            if (statsA.dg !== statsB.dg) {
              return statsB.dg - statsA.dg;
            }
            // Desempate: orden relativo actual en group.teams
            return group.teams.indexOf(a) - group.teams.indexOf(b);
          });

          return (
            <div
              key={group.id}
              className="group-section"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="group-section__left">
                <GroupCard
                  group={group}
                  sortedTeams={sortedTeams}
                  standings={standings}
                  index={index}
                  onReorder={handleReorder}
                />
              </div>
              <div className="group-section__right glass">
                <GroupMatches
                  matches={groupMatches}
                  teams={group.teams}
                  onScoreChange={handleScoreChange}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="groups-view__actions">
        <button
          type="button"
          onClick={handleGenerateBracket}
          className="btn-generate-bracket"
        >
          {knockoutMatches ? '🔄 Actualizar Cuadro' : '🏆 Generar Cuadro'}
        </button>
      </div>

      {knockoutMatches && (
        <div ref={bracketRef} className="groups-view__bracket-section">
          <KnockoutBracket
            matches={knockoutMatches}
            onSelectWinner={handleSelectWinner}
          />
        </div>
      )}
    </div>
  );
}

export default GroupsView;
