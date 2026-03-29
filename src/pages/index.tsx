import React, { useState, useEffect, useCallback, useRef } from 'react';
import Head from 'next/head';
import { useStore } from '@/store/useStore';
import { useTheme } from '@/hooks/useTheme';
import { Header } from '@/components/layout/Header';
import {
  ProblemCreator,
  ComponentTree,
  ComponentEditor,
  AddComponentModal,
  StateVisualizer,
  PerformanceAnalyzer,
  CodeGenerator,
  SaveLoadPanel,
} from '@/components/features';
import { Button, Tabs, Modal, ModalFooter, Input } from '@/components/ui';
import { cn } from '@/utils/cn';
import {
  Plus,
  PlusCircle,
  Layers,
  Database,
  Zap,
  Code,
  FileText,
  ChevronLeft,
  ChevronRight,
  Upload,
} from 'lucide-react';

export default function Home() {
  useTheme();
  const {
    currentDesign,
    selectedComponentId,
    sidebarTab,
    setSidebarTab,
    saveDesign,
    loadAllDesigns,
    designs,
    loadDesign,
    createNewDesign,
    importDesign,
    exportDesign,
    selectComponent,
  } = useStore();

  const [showAddComponent, setShowAddComponent] = useState(false);
  const [addToParentId, setAddToParentId] = useState<string | null>(null);
  const [showLoadModal, setShowLoadModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [showNewDesignModal, setShowNewDesignModal] = useState(false);
  const [newDesignName, setNewDesignName] = useState('');
  const [importJson, setImportJson] = useState('');
  const [importError, setImportError] = useState('');
  const [leftPanelCollapsed, setLeftPanelCollapsed] = useState(false);
  const [rightPanelCollapsed, setRightPanelCollapsed] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load designs on mount
  useEffect(() => {
    loadAllDesigns();
  }, [loadAllDesigns]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Save: Ctrl/Cmd + S
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        if (currentDesign) {
          saveDesign();
        }
      }
      // New component: Ctrl/Cmd + N
      if ((e.ctrlKey || e.metaKey) && e.key === 'n' && currentDesign) {
        e.preventDefault();
        setAddToParentId(selectedComponentId);
        setShowAddComponent(true);
      }
      // Escape: Deselect component
      if (e.key === 'Escape') {
        selectComponent(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentDesign, saveDesign, selectedComponentId, selectComponent]);

  const handleAddComponent = (parentId: string | null = null) => {
    setAddToParentId(parentId);
    setShowAddComponent(true);
  };

  const handleSave = useCallback(() => {
    if (currentDesign) {
      saveDesign();
    }
  }, [currentDesign, saveDesign]);

  const handleLoad = () => {
    setShowLoadModal(true);
  };

  const handleExport = () => {
    const json = exportDesign();
    if (!json) return;

    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${currentDesign?.name || 'design'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    setShowImportModal(true);
  };

  const handleImportSubmit = () => {
    try {
      importDesign(importJson);
      setShowImportModal(false);
      setImportJson('');
      setImportError('');
    } catch {
      setImportError('Invalid JSON format');
    }
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setImportJson(event.target?.result as string);
      setImportError('');
    };
    reader.readAsText(file);
  };

  const handleCreateNew = () => {
    if (!newDesignName.trim()) return;
    createNewDesign(newDesignName.trim());
    setNewDesignName('');
    setShowNewDesignModal(false);
  };

  const tabs = [
    { id: 'components', label: 'Components', icon: <Layers size={14} /> },
    { id: 'state', label: 'State', icon: <Database size={14} /> },
    { id: 'performance', label: 'Performance', icon: <Zap size={14} /> },
    { id: 'code', label: 'Code', icon: <Code size={14} /> },
  ];

  return (
    <>
      <Head>
        <title>Frontend System Design Playground</title>
        <meta
          name="description"
          content="Design, visualize, and simulate frontend architectures"
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div className="h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
        {/* Header */}
        <Header
          onSave={handleSave}
          onLoad={handleLoad}
          onExport={handleExport}
          onImport={handleImport}
        />

        {/* Main Content */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left Panel - Component Tree */}
          <div
            className={cn(
              'border-r border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 transition-all duration-300 flex flex-col',
              leftPanelCollapsed ? 'w-12' : 'w-72'
            )}
          >
            {leftPanelCollapsed ? (
              <button
                onClick={() => setLeftPanelCollapsed(false)}
                className="p-3 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                <ChevronRight size={20} />
              </button>
            ) : (
              <>
                <div className="p-3 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
                  <h2 className="font-semibold text-gray-900 dark:text-white text-sm">
                    Component Tree
                  </h2>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleAddComponent(selectedComponentId)}
                      disabled={!currentDesign}
                    >
                      <Plus size={14} />
                    </Button>
                    <button
                      onClick={() => setLeftPanelCollapsed(true)}
                      className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                    >
                      <ChevronLeft size={16} />
                    </button>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto">
                  {currentDesign ? (
                    Object.keys(currentDesign.components).length > 0 ? (
                      <ComponentTree />
                    ) : (
                      <div className="p-4 text-center">
                        <PlusCircle
                          className="mx-auto text-gray-400 mb-2"
                          size={32}
                        />
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                          No components yet
                        </p>
                        <Button
                          size="sm"
                          onClick={() => handleAddComponent(null)}
                        >
                          Add Root Component
                        </Button>
                      </div>
                    )
                  ) : (
                    <div className="p-4 text-center">
                      <Layers className="mx-auto text-gray-400 mb-2" size={32} />
                      <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
                        Create or load a design
                      </p>
                      <div className="flex flex-col gap-2">
                        <Button
                          size="sm"
                          onClick={() => setShowNewDesignModal(true)}
                        >
                          New Design
                        </Button>
                        {designs.length > 0 && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setShowLoadModal(true)}
                          >
                            Load Existing
                          </Button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Center Panel - Problem & Editor */}
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Problem Section */}
            <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
              {currentDesign?.problem ? (
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="font-semibold text-gray-900 dark:text-white">
                      {currentDesign.problem.title}
                    </h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mt-1">
                      {currentDesign.problem.description}
                    </p>
                    <div className="flex gap-4 mt-2 text-xs text-gray-500">
                      <span>Users: {currentDesign.problem.scale.users}</span>
                      <span>Traffic: {currentDesign.problem.scale.traffic}</span>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSidebarTab('components')}
                  >
                    <FileText size={14} className="mr-1" />
                    Edit
                  </Button>
                </div>
              ) : currentDesign ? (
                <div className="text-center py-4">
                  <FileText className="mx-auto text-gray-400 mb-2" size={24} />
                  <p className="text-sm text-gray-500 mb-2">
                    No problem statement defined
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSidebarTab('components')}
                  >
                    Define Problem
                  </Button>
                </div>
              ) : (
                <div className="text-center py-4">
                  <p className="text-sm text-gray-500">
                    Create a design to get started
                  </p>
                </div>
              )}
            </div>

            {/* Tabs & Content */}
            <div className="flex-1 overflow-hidden flex flex-col">
              <div className="px-4 pt-2 bg-white dark:bg-gray-800">
                <Tabs
                  tabs={tabs}
                  activeTab={sidebarTab}
                  onChange={(tab) =>
                    setSidebarTab(
                      tab as 'components' | 'state' | 'performance' | 'code'
                    )
                  }
                />
              </div>

              <div className="flex-1 overflow-y-auto p-4 bg-gray-50 dark:bg-gray-900">
                {sidebarTab === 'components' && <ProblemCreator />}
                {sidebarTab === 'state' && <StateVisualizer />}
                {sidebarTab === 'performance' && <PerformanceAnalyzer />}
                {sidebarTab === 'code' && <CodeGenerator />}
              </div>
            </div>
          </div>

          {/* Right Panel - Editor/Save/Load */}
          <div
            className={cn(
              'border-l border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 transition-all duration-300 flex flex-col',
              rightPanelCollapsed ? 'w-12' : 'w-80'
            )}
          >
            {rightPanelCollapsed ? (
              <button
                onClick={() => setRightPanelCollapsed(false)}
                className="p-3 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                <ChevronLeft size={20} />
              </button>
            ) : (
              <>
                <div className="p-3 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
                  <h2 className="font-semibold text-gray-900 dark:text-white text-sm">
                    {selectedComponentId ? 'Component Editor' : 'Design Manager'}
                  </h2>
                  <button
                    onClick={() => setRightPanelCollapsed(true)}
                    className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto p-3">
                  {selectedComponentId ? (
                    <ComponentEditor />
                  ) : (
                    <SaveLoadPanel />
                  )}
                </div>

                {selectedComponentId && currentDesign && (
                  <div className="p-3 border-t border-gray-200 dark:border-gray-700">
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full"
                      onClick={() =>
                        handleAddComponent(selectedComponentId)
                      }
                    >
                      <Plus size={14} className="mr-1" />
                      Add Child Component
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Add Component Modal */}
      <AddComponentModal
        isOpen={showAddComponent}
        onClose={() => {
          setShowAddComponent(false);
          setAddToParentId(null);
        }}
        parentId={addToParentId}
      />

      {/* Load Design Modal */}
      <Modal
        isOpen={showLoadModal}
        onClose={() => setShowLoadModal(false)}
        title="Load Design"
        size="md"
      >
        {designs.length === 0 ? (
          <p className="text-gray-500 text-center py-8">
            No saved designs yet
          </p>
        ) : (
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {designs.map((design) => (
              <button
                key={design.id}
                onClick={() => {
                  loadDesign(design.id);
                  setShowLoadModal(false);
                }}
                className="w-full flex items-center justify-between p-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors text-left"
              >
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {design.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {Object.keys(design.components).length} components •{' '}
                    {new Date(design.updatedAt).toLocaleDateString()}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
        <ModalFooter>
          <Button variant="ghost" onClick={() => setShowLoadModal(false)}>
            Cancel
          </Button>
        </ModalFooter>
      </Modal>

      {/* Import Modal */}
      <Modal
        isOpen={showImportModal}
        onClose={() => {
          setShowImportModal(false);
          setImportJson('');
          setImportError('');
        }}
        title="Import Design"
      >
        <div className="space-y-4">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleImportFile}
            className="hidden"
          />
          <Button
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
            className="w-full"
          >
            <Upload size={14} className="mr-2" />
            Select JSON File
          </Button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200 dark:border-gray-700" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white dark:bg-gray-800 px-2 text-gray-500">
                or paste JSON
              </span>
            </div>
          </div>

          <textarea
            value={importJson}
            onChange={(e) => {
              setImportJson(e.target.value);
              setImportError('');
            }}
            placeholder='{"name": "My Design", ...}'
            className="w-full h-48 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white font-mono text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          {importError && (
            <p className="text-sm text-red-500">{importError}</p>
          )}
        </div>
        <ModalFooter>
          <Button
            variant="ghost"
            onClick={() => {
              setShowImportModal(false);
              setImportJson('');
              setImportError('');
            }}
          >
            Cancel
          </Button>
          <Button onClick={handleImportSubmit} disabled={!importJson.trim()}>
            Import
          </Button>
        </ModalFooter>
      </Modal>

      {/* New Design Modal */}
      <Modal
        isOpen={showNewDesignModal}
        onClose={() => setShowNewDesignModal(false)}
        title="Create New Design"
      >
        <Input
          label="Design Name"
          placeholder="e.g., Swiggy Homepage, Netflix UI"
          value={newDesignName}
          onChange={(e) => setNewDesignName(e.target.value)}
          autoFocus
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleCreateNew();
          }}
        />
        <ModalFooter>
          <Button variant="ghost" onClick={() => setShowNewDesignModal(false)}>
            Cancel
          </Button>
          <Button onClick={handleCreateNew} disabled={!newDesignName.trim()}>
            Create
          </Button>
        </ModalFooter>
      </Modal>
    </>
  );
}
