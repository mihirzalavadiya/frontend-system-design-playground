import React, { useState, useRef, useEffect } from 'react';
import { useStore } from '@/store/useStore';
import { Button, Card, Input, Modal, ModalFooter, Badge } from '@/components/ui';
import { cn } from '@/utils/cn';
import {
  Save,
  FolderOpen,
  Plus,
  Trash2,
  Download,
  Upload,
  Clock,
  FileJson,
  Check,
  X,
} from 'lucide-react';

interface SaveLoadPanelProps {
  className?: string;
}

export function SaveLoadPanel({ className }: SaveLoadPanelProps) {
  const {
    currentDesign,
    designs,
    createNewDesign,
    saveDesign,
    loadDesign,
    deleteDesign,
    loadAllDesigns,
    exportDesign,
    importDesign,
    updateDesign,
  } = useStore();

  const [showNewModal, setShowNewModal] = useState(false);
  const [showLoadModal, setShowLoadModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [newDesignName, setNewDesignName] = useState('');
  const [importJson, setImportJson] = useState('');
  const [importError, setImportError] = useState('');
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadAllDesigns();
  }, [loadAllDesigns]);

  const handleCreateNew = () => {
    if (!newDesignName.trim()) return;
    createNewDesign(newDesignName.trim());
    setNewDesignName('');
    setShowNewModal(false);
  };

  const handleSave = async () => {
    if (!currentDesign) return;
    setSaveStatus('saving');
    await saveDesign();
    setSaveStatus('saved');
    setTimeout(() => setSaveStatus('idle'), 2000);
  };

  const handleLoad = async (id: string) => {
    await loadDesign(id);
    setShowLoadModal(false);
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this design?')) {
      await deleteDesign(id);
    }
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

  const handleImportFromFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setImportJson(content);
      setImportError('');
    };
    reader.readAsText(file);
  };

  const handleImport = () => {
    try {
      importDesign(importJson);
      setShowImportModal(false);
      setImportJson('');
      setImportError('');
    } catch (error) {
      setImportError('Invalid JSON format. Please check your file.');
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className={cn('space-y-4', className)}>
      {/* Current Design Info */}
      {currentDesign ? (
        <Card padding="md">
          <div className="flex items-start justify-between mb-3">
            <div>
              <Input
                value={currentDesign.name}
                onChange={(e) => updateDesign({ name: e.target.value })}
                className="font-semibold text-lg border-none p-0 bg-transparent focus:ring-0"
              />
              <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                <Clock size={10} />
                Last updated: {formatDate(currentDesign.updatedAt)}
              </p>
            </div>
            <Badge variant="primary" size="sm">
              Active
            </Badge>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center text-xs mb-4">
            <div className="p-2 bg-gray-50 dark:bg-gray-700/50 rounded">
              <p className="font-semibold text-gray-900 dark:text-white">
                {Object.keys(currentDesign.components).length}
              </p>
              <p className="text-gray-500">Components</p>
            </div>
            <div className="p-2 bg-gray-50 dark:bg-gray-700/50 rounded">
              <p className="font-semibold text-gray-900 dark:text-white">
                {currentDesign.globalState.length}
              </p>
              <p className="text-gray-500">Global States</p>
            </div>
            <div className="p-2 bg-gray-50 dark:bg-gray-700/50 rounded">
              <p className="font-semibold text-gray-900 dark:text-white">
                {currentDesign.problem ? 1 : 0}
              </p>
              <p className="text-gray-500">Problem</p>
            </div>
          </div>

          <div className="flex gap-2">
            <Button
              onClick={handleSave}
              disabled={saveStatus === 'saving'}
              className="flex-1"
            >
              {saveStatus === 'saving' ? (
                <>
                  <span className="animate-spin mr-1">⏳</span>
                  Saving...
                </>
              ) : saveStatus === 'saved' ? (
                <>
                  <Check size={14} className="mr-1" />
                  Saved!
                </>
              ) : (
                <>
                  <Save size={14} className="mr-1" />
                  Save
                </>
              )}
            </Button>
            <Button variant="outline" onClick={handleExport}>
              <Download size={14} />
            </Button>
          </div>
        </Card>
      ) : (
        <Card className="text-center py-8">
          <FileJson className="mx-auto text-gray-400 mb-3" size={32} />
          <p className="text-gray-500 dark:text-gray-400 mb-4">
            No design loaded
          </p>
          <div className="flex gap-2 justify-center">
            <Button onClick={() => setShowNewModal(true)}>
              <Plus size={14} className="mr-1" />
              New Design
            </Button>
            {designs.length > 0 && (
              <Button variant="outline" onClick={() => setShowLoadModal(true)}>
                <FolderOpen size={14} className="mr-1" />
                Load
              </Button>
            )}
          </div>
        </Card>
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowNewModal(true)}
          className="justify-start"
        >
          <Plus size={14} className="mr-2" />
          New Design
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowLoadModal(true)}
          disabled={designs.length === 0}
          className="justify-start"
        >
          <FolderOpen size={14} className="mr-2" />
          Load ({designs.length})
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowImportModal(true)}
          className="justify-start"
        >
          <Upload size={14} className="mr-2" />
          Import JSON
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={handleExport}
          disabled={!currentDesign}
          className="justify-start"
        >
          <Download size={14} className="mr-2" />
          Export JSON
        </Button>
      </div>

      {/* Recent Designs */}
      {designs.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
            Recent Designs
          </h3>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {designs.slice(0, 5).map((design) => (
              <button
                key={design.id}
                onClick={() => handleLoad(design.id)}
                className={cn(
                  'w-full flex items-center justify-between p-3 rounded-lg border transition-colors text-left',
                  design.id === currentDesign?.id
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                )}
              >
                <div>
                  <p className="font-medium text-gray-900 dark:text-white text-sm">
                    {design.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {Object.keys(design.components).length} components
                  </p>
                </div>
                <button
                  onClick={(e) => handleDelete(design.id, e)}
                  className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                >
                  <Trash2 size={14} />
                </button>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* New Design Modal */}
      <Modal
        isOpen={showNewModal}
        onClose={() => setShowNewModal(false)}
        title="Create New Design"
      >
        <Input
          label="Design Name"
          placeholder="e.g., Swiggy Homepage, Netflix Dashboard"
          value={newDesignName}
          onChange={(e) => setNewDesignName(e.target.value)}
          autoFocus
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleCreateNew();
          }}
        />
        <ModalFooter>
          <Button variant="ghost" onClick={() => setShowNewModal(false)}>
            Cancel
          </Button>
          <Button onClick={handleCreateNew} disabled={!newDesignName.trim()}>
            Create
          </Button>
        </ModalFooter>
      </Modal>

      {/* Load Design Modal */}
      <Modal
        isOpen={showLoadModal}
        onClose={() => setShowLoadModal(false)}
        title="Load Design"
        size="lg"
      >
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {designs.map((design) => (
            <button
              key={design.id}
              onClick={() => handleLoad(design.id)}
              className="w-full flex items-center justify-between p-4 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors text-left"
            >
              <div>
                <p className="font-semibold text-gray-900 dark:text-white">
                  {design.name}
                </p>
                <div className="flex gap-3 text-xs text-gray-500 mt-1">
                  <span>{Object.keys(design.components).length} components</span>
                  <span>{design.globalState.length} states</span>
                  <span>{formatDate(design.updatedAt)}</span>
                </div>
              </div>
              <button
                onClick={(e) => handleDelete(design.id, e)}
                className="p-2 text-gray-400 hover:text-red-500 transition-colors"
              >
                <Trash2 size={16} />
              </button>
            </button>
          ))}
        </div>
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
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleImportFromFile}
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
          </div>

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
            <p className="text-sm text-red-500 flex items-center gap-1">
              <X size={14} />
              {importError}
            </p>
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
          <Button onClick={handleImport} disabled={!importJson.trim()}>
            Import
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  );
}
