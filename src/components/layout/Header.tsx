import React, { useState } from 'react';
import { useStore } from '@/store/useStore';
import { useTheme } from '@/hooks/useTheme';
import { Button, Badge, Tooltip } from '@/components/ui';
import { TemplateGallery } from '@/components/features/TemplateGallery';
import {
  Sun,
  Moon,
  Monitor,
  Layers,
  Save,
  FolderOpen,
  Download,
  Upload,
  LayoutTemplate,
  Github,
} from 'lucide-react';

interface HeaderProps {
  onSave: () => void;
  onLoad: () => void;
  onExport: () => void;
  onImport: () => void;
}

export function Header({ onSave, onLoad, onExport, onImport }: HeaderProps) {
  const { currentDesign } = useStore();
  const { theme, setTheme } = useTheme();
  const [showTemplates, setShowTemplates] = useState(false);

  const themeIcons = {
    light: <Sun size={16} />,
    dark: <Moon size={16} />,
    system: <Monitor size={16} />,
  };

  const cycleTheme = () => {
    const themes: ('light' | 'dark' | 'system')[] = ['light', 'dark', 'system'];
    const currentIndex = themes.indexOf(theme);
    const nextIndex = (currentIndex + 1) % themes.length;
    setTheme(themes[nextIndex]);
  };

  return (
    <>
      <header className="h-14 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between px-4">
        {/* Left - Logo & Title */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400">
            <Layers size={24} />
            <span className="font-bold text-lg hidden sm:inline">
              Frontend System Design
            </span>
            <span className="font-bold text-lg sm:hidden">FSD</span>
          </div>
          {currentDesign && (
            <>
              <span className="text-gray-300 dark:text-gray-600">/</span>
              <span className="font-medium text-gray-700 dark:text-gray-300 truncate max-w-[200px]">
                {currentDesign.name}
              </span>
              {Object.keys(currentDesign.components).length > 0 && (
                <Badge variant="default" size="sm">
                  {Object.keys(currentDesign.components).length} components
                </Badge>
              )}
            </>
          )}
        </div>

        {/* Right - Actions */}
        <div className="flex items-center gap-2">
          {/* Templates */}
          <Tooltip content="Templates">
            <Button variant="ghost" size="sm" onClick={() => setShowTemplates(true)}>
              <LayoutTemplate size={16} />
              <span className="ml-1 hidden md:inline">Templates</span>
            </Button>
          </Tooltip>

          <div className="w-px h-6 bg-gray-200 dark:bg-gray-700 mx-1" />

          {/* Save/Load */}
          <Tooltip content="Save (Ctrl+S)">
            <Button variant="ghost" size="sm" onClick={onSave} disabled={!currentDesign}>
              <Save size={16} />
            </Button>
          </Tooltip>
          <Tooltip content="Load">
            <Button variant="ghost" size="sm" onClick={onLoad}>
              <FolderOpen size={16} />
            </Button>
          </Tooltip>

          <div className="w-px h-6 bg-gray-200 dark:bg-gray-700 mx-1" />

          {/* Import/Export */}
          <Tooltip content="Export JSON">
            <Button variant="ghost" size="sm" onClick={onExport} disabled={!currentDesign}>
              <Download size={16} />
            </Button>
          </Tooltip>
          <Tooltip content="Import JSON">
            <Button variant="ghost" size="sm" onClick={onImport}>
              <Upload size={16} />
            </Button>
          </Tooltip>

          <div className="w-px h-6 bg-gray-200 dark:bg-gray-700 mx-1" />

          {/* Theme Toggle */}
          <Tooltip content={`Theme: ${theme}`}>
            <Button variant="ghost" size="sm" onClick={cycleTheme}>
              {themeIcons[theme]}
            </Button>
          </Tooltip>

          {/* GitHub Link */}
          <Tooltip content="GitHub">
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
            >
              <Github size={16} />
            </a>
          </Tooltip>
        </div>
      </header>

      <TemplateGallery isOpen={showTemplates} onClose={() => setShowTemplates(false)} />
    </>
  );
}
