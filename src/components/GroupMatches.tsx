import './GroupMatches.css';
import { Match, Team } from '../types';

interface GroupMatchesProps {
  matches: Match[];
  teams: Team[];
  onScoreChange: (matchId: string, side: 'home' | 'away', score: number | null) => void;
}

/**
 * CONCEPTO REACT: Componentes Controlados (Controlled Components)
 *
 * Los <input> tienen su valor controlado por el estado de React (via props).
 * Cuando el usuario escribe, llamamos onScoreChange para actualizar el estado
 * en el componente padre (GroupsView), y el nuevo valor baja otra vez por props.
 *
 * Flujo: usuario escribe → onScoreChange → padre actualiza estado → React re-renderiza → input muestra nuevo valor
 *
 * En UI5 sería como un Input con value="{/score}" y liveChange que actualiza el modelo.
 */
function GroupMatches({ matches, teams, onScoreChange }: GroupMatchesProps) {
  // Función helper para encontrar un equipo por su ID
  const getTeam = (teamId: string): Team => {
    return teams.find((t) => t.id === teamId)!;
  };

  const handleInputChange = (
    matchId: string,
    side: 'home' | 'away',
    value: string
  ) => {
    // Si el input está vacío, ponemos null (no rellenado)
    // Si tiene un número válido (0-99), lo usamos
    if (value === '') {
      onScoreChange(matchId, side, null);
    } else {
      const num = parseInt(value, 10);
      if (!isNaN(num) && num >= 0 && num <= 99) {
        onScoreChange(matchId, side, num);
      }
    }
  };

  return (
    <div className="group-matches">
      <div className="group-matches__header">
        <h3 className="group-matches__title">Partidos</h3>
        <span className="group-matches__count">
          {matches.filter((m) => m.homeScore !== null && m.awayScore !== null).length}/{matches.length}
        </span>
      </div>

      <div className="group-matches__list">
        {matches.map((match) => {
          const home = getTeam(match.homeTeamId);
          const away = getTeam(match.awayTeamId);

          return (
            <div key={match.id} className="match-row">
              {/* Equipo local */}
              <div className="match-row__team match-row__team--home">
                <img
                  className="match-row__flag"
                  src={`https://cdn.jsdelivr.net/gh/lipis/flag-icons/flags/4x3/${home.code}.svg`}
                  alt={home.name}
                  width="20"
                  height="14"
                />
                <span className="match-row__name">{home.fifaCode}</span>
              </div>

              {/* Marcador */}
              <div className="match-row__score">
                <input
                  type="text"
                  inputMode="numeric"
                  className="match-row__input"
                  value={match.homeScore ?? ''}
                  onChange={(e) => handleInputChange(match.id, 'home', e.target.value)}
                  placeholder="–"
                  maxLength={2}
                  aria-label={`Goles de ${home.name}`}
                />
                <span className="match-row__separator">:</span>
                <input
                  type="text"
                  inputMode="numeric"
                  className="match-row__input"
                  value={match.awayScore ?? ''}
                  onChange={(e) => handleInputChange(match.id, 'away', e.target.value)}
                  placeholder="–"
                  maxLength={2}
                  aria-label={`Goles de ${away.name}`}
                />
              </div>

              {/* Equipo visitante */}
              <div className="match-row__team match-row__team--away">
                <span className="match-row__name">{away.fifaCode}</span>
                <img
                  className="match-row__flag"
                  src={`https://cdn.jsdelivr.net/gh/lipis/flag-icons/flags/4x3/${away.code}.svg`}
                  alt={away.name}
                  width="20"
                  height="14"
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default GroupMatches;
