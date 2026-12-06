import { useTheme } from '../hooks/useTheme';
import { IconMoon, IconSun } from './Icons';

export default function ThemeToggle({ className = '' }) {
  const [theme, toggle] = useTheme();
  const next = theme === 'dark' ? 'light' : 'dark';
  return (
    <button type="button" className={`icon-btn ${className}`} onClick={toggle} aria-label={`Switch to ${next} theme`} title={`Switch to ${next} theme`}>
      {theme === 'dark' ? <IconSun /> : <IconMoon />}
    </button>
  );
}
