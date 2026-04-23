import React from 'react';
import { Sun, Moon, Search, Command } from 'lucide-react';
import { useThemeStore } from '@/store/themeStore';
import { useAppStore } from '@/store/appStore';
import { cn } from '@/lib/utils';

export const Header: React.FC = () => {
  const { theme, toggleTheme } = useThemeStore();
  const { setSearchOpen } = useAppStore();

  return (
    <header className="flex items-center justify-between px-4 py-2 border-b bg-background/80 backdrop-blur-sm">
      <div className="flex items-center gap-2">
        <h1 className="font-semibold text-sm">Markdown 笔记</h1>
      </div>
      
      <div className="flex items-center gap-1">
        {/* 搜索按钮 */}
        <button
          onClick={() => setSearchOpen(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
        >
          <Search className="w-4 h-4" />
          <span className="hidden sm:inline">搜索</span>
          <kbd className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 text-xs bg-muted border rounded">
            <Command className="w-3 h-3" />K
          </kbd>
        </button>

        {/* 主题切换 */}
        <button
          onClick={toggleTheme}
          className={cn(
            'p-1.5 rounded-md transition-colors',
            theme === 'dark'
              ? 'hover:bg-accent text-yellow-400'
              : 'hover:bg-accent text-muted-foreground'
          )}
          title={theme === 'dark' ? '切换到浅色主题' : '切换到深色主题'}
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4" />
          ) : (
            <Moon className="w-4 h-4" />
          )}
        </button>
      </div>
    </header>
  );
};
