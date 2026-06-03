import { useState } from 'react';
import './App.css';
import { TabId, Tab } from './types';
import GroupsView from './components/GroupsView';
import Placeholder from './components/Placeholder';

const tabs: Tab[] = [
  { id: 'porra', label: 'Porra', icon: '⚽' },
  { id: 'ranking', label: 'Ranking', icon: '🏆' },
  { id: 'calendario', label: 'Calendario', icon: '📅' },
];

function App() {
  const [activeTab, setActiveTab] = useState<TabId>('porra');

  return (
    <div className="app">
      <header className="app-header">
        <span className="app-header__emoji" role="img" aria-label="Balón de fútbol">
          ⚽
        </span>
        <h1 className="app-header__title">World Cup 2026</h1>
        <p className="app-header__subtitle">Porra del Mundial</p>
      </header>

      <nav className="tab-nav glass" role="tablist" aria-label="Secciones principales">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            id={`tab-${tab.id}`}
            aria-selected={activeTab === tab.id}
            aria-controls={`panel-${tab.id}`}
            className={`tab-nav__btn ${activeTab === tab.id ? 'tab-nav__btn--active' : ''}`}
            onClick={() => {
              setActiveTab(tab.id);
            }}
          >
            <span className="tab-nav__icon" aria-hidden="true">{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </nav>

      <main
        className="tab-content"
        key={activeTab}
        role="tabpanel"
        id={`panel-${activeTab}`}
        aria-labelledby={`tab-${activeTab}`}
      >
        {activeTab === 'porra' && <GroupsView />}
        {activeTab === 'ranking' && (
          <Placeholder
            icon="🏆"
            title="Ranking"
            description="Aquí aparecerá el ranking de las porras una vez que se implementen los resultados. ¡Próximamente!"
          />
        )}
        {activeTab === 'calendario' && (
          <Placeholder
            icon="📅"
            title="Calendario"
            description="Aquí se mostrarán los partidos del mundial con resultados en tiempo real. ¡Próximamente!"
          />
        )}
      </main>
    </div>
  );
}

export default App;
