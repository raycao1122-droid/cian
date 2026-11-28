import { BookOpen, Calendar } from "lucide-react";
import { NavLink } from "react-router";

export function TabBar() {
  return (
    <nav className="tabbar" aria-label="主导航">
      <NavLink to="/" end className={({ isActive }) => (isActive ? "tab active" : "tab")}>
        <Calendar strokeWidth={1.75} />
        <span>今日</span>
      </NavLink>
      <NavLink to="/library" className={({ isActive }) => (isActive ? "tab active" : "tab")}>
        <BookOpen strokeWidth={1.75} />
        <span>词库</span>
      </NavLink>
    </nav>
  );
}
