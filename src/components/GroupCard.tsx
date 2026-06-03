import { useState, useRef } from 'react';
import './GroupCard.css';
import { Group, Team, TeamStats } from '../types';

interface GroupCardProps {
  group: Group;
  sortedTeams: Team[];
  standings: Record<string, TeamStats>;
  index: number;
  onReorder: (groupId: string, draggedTeamId: string, targetTeamId: string) => void;
}

function GroupCard({ group, sortedTeams, standings, index, onReorder }: GroupCardProps) {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);
  const dragNodeRef = useRef<HTMLDivElement | null>(null);

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, idx: number) => {
    setDragIndex(idx);
    dragNodeRef.current = e.currentTarget;
    e.dataTransfer.effectAllowed = 'move';
    // Small delay so the browser captures the element before we style it
    setTimeout(() => {
      if (dragNodeRef.current) {
        dragNodeRef.current.classList.add('team-row--dragging');
      }
    }, 0);
  };

  const handleDragEnter = (idx: number) => {
    if (dragIndex === null || dragIndex === idx) return;
    setOverIndex(idx);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    // Only reset if we're truly leaving the element
    const relatedTarget = e.relatedTarget as Node | null;
    if (e.currentTarget.contains(relatedTarget)) return;
    setOverIndex(null);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, dropIdx: number) => {
    e.preventDefault();
    if (dragIndex === null || dragIndex === dropIdx) return;

    const draggedTeam = sortedTeams[dragIndex];
    const targetTeam = sortedTeams[dropIdx];

    onReorder(group.id, draggedTeam.id, targetTeam.id);
    setDragIndex(null);
    setOverIndex(null);
  };

  const handleDragEnd = () => {
    if (dragNodeRef.current) {
      dragNodeRef.current.classList.remove('team-row--dragging');
    }
    setDragIndex(null);
    setOverIndex(null);
    dragNodeRef.current = null;
  };

  const getPositionClass = (position: number): string => {
    if (position <= 2) return 'team-row--qualified';
    if (position === 3) return 'team-row--third';
    return 'team-row--eliminated';
  };

  return (
    <div
      className="group-card glass"
      style={{ animationDelay: `${index * 80}ms` }}
    >
      <div className="group-card__header">
        <h2 className="group-card__title">{group.name}</h2>
        <span className="group-card__badge">Clasificación</span>
      </div>

      <div className="group-card__table-header">
        <span className="col-pos">#</span>
        <span className="col-team">Equipo</span>
        <span className="col-stat">PJ</span>
        <span className="col-stat">DG</span>
        <span className="col-stat">Pts</span>
        <span className="col-handle"></span>
      </div>

      <div className="group-card__teams" role="list" aria-label={`Equipos del ${group.name}`}>
        {sortedTeams.map((team, idx) => {
          const stats = standings[team.id];
          const formattedDG = stats.dg > 0 ? `+${stats.dg}` : stats.dg;

          return (
            <div
              key={team.id}
              role="listitem"
              draggable
              className={`team-row ${getPositionClass(idx + 1)} ${
                dragIndex === idx ? 'team-row--dragging' : ''
              } ${overIndex === idx ? 'team-row--drag-over' : ''}`}
              onDragStart={(e) => handleDragStart(e, idx)}
              onDragEnter={() => handleDragEnter(idx)}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, idx)}
              onDragEnd={handleDragEnd}
              aria-label={`${idx + 1}. ${team.name}`}
            >
              <span className="team-row__position">{idx + 1}</span>
              <img
                className="team-row__flag"
                src={`https://cdn.jsdelivr.net/gh/lipis/flag-icons/flags/4x3/${team.code}.svg`}
                alt={`Bandera de ${team.name}`}
                loading="lazy"
                width="32"
                height="22"
              />
              <span className="team-row__name">{team.name}</span>
              <span className="team-row__code">{team.fifaCode}</span>
              <span className="team-row__stat">{stats.pj}</span>
              <span className="team-row__stat">{formattedDG}</span>
              <span className="team-row__stat team-row__stat--pts">{stats.pts}</span>
              <div className="team-row__drag-handle" aria-hidden="true">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="group-card__legend">
        <div className="group-card__legend-item">
          <span className="group-card__legend-dot group-card__legend-dot--qualified"></span>
          Clasificado
        </div>
        <div className="group-card__legend-item">
          <span className="group-card__legend-dot group-card__legend-dot--third"></span>
          Posible 3º
        </div>
      </div>
    </div>
  );
}

export default GroupCard;
