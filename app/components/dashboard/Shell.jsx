import TopBar from "./TopBar";
import IconNav from "./IconNav";
import UserMenu from "./UserMenu";
import "./shell.css";

export default function Shell({ children, settings, navItems, iconNavItems, user, isAdmin }) {
  return (
    <div className="shell-layout">
      <TopBar settings={settings} navItems={navItems} />
      <IconNav items={iconNavItems} />
      <UserMenu user={user} isAdmin={isAdmin} />
      <main className="shell-container" role="main">
        {children}
      </main>
    </div>
  );
}