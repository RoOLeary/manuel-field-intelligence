import { House, Lightbulb, UserRound } from 'lucide-react';

const ITEMS = [
  { id: 'home', label: 'Home', icon: House },
  { id: 'knowledge', label: 'Knowledge', icon: Lightbulb },
  { id: 'profile', label: 'Profile', icon: UserRound },
] as const;

export function BottomNav({
  active,
  onHome,
  onProfile,
}: {
  active: 'home' | 'knowledge' | 'profile';
  onHome: () => void;
  onProfile: () => void;
}) {
  return (
    <nav className="grid shrink-0 grid-cols-3 border-t border-card-line bg-white pb-1 pt-2">
      {ITEMS.map(({ id, label, icon: Icon }) => {
        const isActive = id === active;
        const onClick = id === 'home' ? onHome : id === 'profile' ? onProfile : undefined;
        return (
          <button
            key={id}
            type="button"
            onClick={onClick}
            className={`flex flex-col items-center gap-0.5 text-[12px] ${
              isActive ? 'font-medium text-manuel-blue' : 'text-manuel-slate'
            }`}
          >
            <span
              className={`flex h-8 w-14 items-center justify-center rounded-full ${
                isActive ? 'bg-manuel-blue-light' : ''
              }`}
            >
              <Icon className="h-5 w-5" strokeWidth={1.75} />
            </span>
            {label}
          </button>
        );
      })}
    </nav>
  );
}
