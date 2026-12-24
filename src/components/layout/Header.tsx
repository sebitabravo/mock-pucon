import React, { useState } from 'react';
import { Bell } from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';
import ThemeSwitcher from '../ui/ThemeSwitcher';
import CustomTooltip from '../ui/CustomTooltip';
import SimpleNotificationsPanel from '../sidebar/NotificationsPanel';
import { APP_CONFIG } from '../../config/constants';

const Header: React.FC = () => {
  const [theme, setTheme] = useTheme();
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  // Simulamos 4 notificaciones para la demo
  const [notificationCount, setNotificationCount] = useState(4);

  return (
    <header className="flex flex-wrap gap-4 justify-between items-start p-4 sm:p-6 lg:p-8 pb-0">
      <div className="min-w-0 w-full lg:flex-1">
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white break-words">
          {APP_CONFIG.name}
        </h2>
        <p className="text-sm sm:text-base text-gray-500 dark:text-slate-400">
          {APP_CONFIG.description}
        </p>
      </div>

      <div className="flex items-center gap-4 flex-shrink-0">
        <ThemeSwitcher theme={theme} setTheme={setTheme} />

        <CustomTooltip
          title="Avisos simulados"
          content={`Alertas simuladas del Río Claro. Tienes ${notificationCount} notificaciones pendientes.`}
          icon={Bell}
          position="bottom"
        >
          <button
            aria-label="Avisos simulados"
            onClick={() => setNotificationsOpen(true)}
            className="relative text-red-500 dark:text-red-400 hover:text-red-600 dark:hover:text-red-300 transition-colors"
          >
            <Bell className="w-6 h-6 animate-pulse" />
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full text-xs flex items-center justify-center text-white font-medium bg-red-500 animate-pulse">
              {notificationCount}
            </span>
          </button>
        </CustomTooltip>

      </div>

      {/* Panel de Notificaciones */}
      <SimpleNotificationsPanel
        onCountChange={setNotificationCount}
        isOpen={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
      />
    </header>
  );
};

export default Header;
