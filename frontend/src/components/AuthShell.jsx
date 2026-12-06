import { IconStar } from './Icons';
import ThemeToggle from './ThemeToggle';

// Two-panel layout for login and signup: brand panel on the left, form on the right.
export default function AuthShell({ children }) {
  return (
    <div className="auth">
      <aside className="auth-panel">
        <span className="brand brand-light">
          <span className="brand-mark" aria-hidden="true"><IconStar width={16} height={16} /></span>
          StoreRate
        </span>
        <div className="auth-pitch">
          <h2>Honest ratings for the stores around you.</h2>
          <p>Rate the places you shop, see how others rate them, and help owners see what's working.</p>
        </div>
        <ul className="auth-points">
          <li><span>01</span>Rate any registered store from one to five</li>
          <li><span>02</span>Change your rating whenever you like</li>
          <li><span>03</span>Owners see live feedback on their dashboard</li>
        </ul>
      </aside>
      <section className="auth-main">
        <ThemeToggle className="auth-theme" />
        <div className="auth-form">{children}</div>
      </section>
    </div>
  );
}
