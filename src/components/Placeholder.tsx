import './Placeholder.css';

interface PlaceholderProps {
  icon: string;
  title: string;
  description: string;
}

function Placeholder({ icon, title, description }: PlaceholderProps) {
  return (
    <div className="placeholder animate-fade-in-up">
      <div className="placeholder__card glass-elevated">
        <span className="placeholder__icon" aria-hidden="true">{icon}</span>
        <h2 className="placeholder__title">{title}</h2>
        <p className="placeholder__description">{description}</p>
        <div className="placeholder__badge">
          <span className="placeholder__badge-dot"></span>
          Próximamente
        </div>
      </div>
    </div>
  );
}

export default Placeholder;
