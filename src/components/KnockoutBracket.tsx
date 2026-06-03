import './KnockoutBracket.css';
import { KnockoutMatch, Team } from '../types';

interface KnockoutBracketProps {
  matches: KnockoutMatch[];
  onSelectWinner: (matchId: string, winnerId: string) => void;
}

function KnockoutBracket({ matches, onSelectWinner }: KnockoutBracketProps) {
  const rounds = [
    { key: 'R32', label: 'Dieciseisavos de Final', matches: matches.filter((m) => m.round === 'R32') },
    { key: 'R16', label: 'Octavos de Final', matches: matches.filter((m) => m.round === 'R16') },
    { key: 'QF', label: 'Cuartos de Final', matches: matches.filter((m) => m.round === 'QF') },
    { key: 'SF', label: 'Semifinales', matches: matches.filter((m) => m.round === 'SF') },
    { key: 'FINAL_3RD', label: 'Finales', matches: matches.filter((m) => m.round === 'FINAL' || m.round === '3RD') },
  ];

  const handleTeamClick = (match: KnockoutMatch, team: Team | null) => {
    if (!team) return; // No se puede seleccionar si aún no está determinado el equipo
    onSelectWinner(match.id, team.id);
  };

  const renderTeamRow = (match: KnockoutMatch, team: Team | null, label: string) => {
    const isWinner = team && match.winnerId === team.id;
    const isLoser = team && match.winnerId && match.winnerId !== team.id;
    const isSelectable = !!team;

    return (
      <button
        type="button"
        disabled={!isSelectable}
        className={`ko-team-row ${isWinner ? 'ko-team-row--winner' : ''} ${
          isLoser ? 'ko-team-row--loser' : ''
        } ${isSelectable ? 'ko-team-row--selectable' : ''}`}
        onClick={() => handleTeamClick(match, team)}
        title={team ? `Hacer clic para avanzar a ${team.name}` : undefined}
      >
        {team ? (
          <>
            <img
              className="ko-team-row__flag"
              src={`https://cdn.jsdelivr.net/gh/lipis/flag-icons/flags/4x3/${team.code}.svg`}
              alt={`Bandera de ${team.name}`}
              loading="lazy"
              width="24"
              height="16"
            />
            <span className="ko-team-row__name">{team.name}</span>
            <span className="ko-team-row__code">{team.fifaCode}</span>
          </>
        ) : (
          <>
            <span className="ko-team-row__placeholder-icon">❓</span>
            <span className="ko-team-row__placeholder-label">{label}</span>
          </>
        )}
        {isWinner && <span className="ko-team-row__check">✓</span>}
      </button>
    );
  };

  const getMatchTitle = (match: KnockoutMatch) => {
    if (match.round === 'FINAL') return 'Gran Final';
    if (match.round === '3RD') return 'Tercer Puesto';
    return `Partido ${match.matchNumber}`;
  };

  return (
    <div className="knockout-bracket glass">
      <div className="knockout-bracket__header">
        <h2 className="knockout-bracket__title">Fase Eliminatoria</h2>
        <p className="knockout-bracket__subtitle">
          Haz clic en las selecciones para avanzar de ronda hasta coronar al Campeón del Mundo.
        </p>
      </div>

      <div className="knockout-bracket__rounds-container">
        {rounds.map((round, rIndex) => (
          <div key={round.key} className={`ko-round ko-round--${round.key.toLowerCase()}`}>
            <h3 className="ko-round__title">{round.label}</h3>
            <div className="ko-round__matches">
              {round.matches.map((match, mIndex) => {
                const hasTeams = match.homeTeam || match.awayTeam;
                
                return (
                  <div
                    key={match.id}
                    className={`ko-match-card ${hasTeams ? 'ko-match-card--active' : ''}`}
                    style={{ animationDelay: `${rIndex * 150 + mIndex * 40}ms` }}
                  >
                    <div className="ko-match-card__header">
                      <span className="ko-match-card__number">{getMatchTitle(match)}</span>
                      {match.winnerId && (
                        <span className="ko-match-card__status-badge">Definido</span>
                      )}
                    </div>
                    <div className="ko-match-card__teams">
                      {renderTeamRow(match, match.homeTeam, match.homeLabel)}
                      <div className="ko-match-card__vs">VS</div>
                      {renderTeamRow(match, match.awayTeam, match.awayLabel)}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default KnockoutBracket;
