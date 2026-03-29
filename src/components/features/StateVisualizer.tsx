import React, { useState } from 'react';
import { useStore } from '@/store/useStore';
import { GlobalState } from '@/types';
import { Button, Card, CardHeader, CardTitle, Input, Select, Badge, Modal, ModalFooter } from '@/components/ui';
import { cn } from '@/utils/cn';
import { Plus, X, Database, ArrowRight, AlertTriangle, Edit2, Trash2 } from 'lucide-react';
import { nanoid } from 'nanoid';

const stateTypes: { value: GlobalState['type']; label: string }[] = [
  { value: 'string', label: 'String' },
  { value: 'number', label: 'Number' },
  { value: 'boolean', label: 'Boolean' },
  { value: 'array', label: 'Array' },
  { value: 'object', label: 'Object' },
];

interface StateVisualizerProps {
  className?: string;
}

export function StateVisualizer({ className }: StateVisualizerProps) {
  const {
    currentDesign,
    addGlobalState,
    updateGlobalState,
    deleteGlobalState,
    selectComponent,
  } = useStore();

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingState, setEditingState] = useState<GlobalState | null>(null);

  // Form state
  const [name, setName] = useState('');
  const [type, setType] = useState<GlobalState['type']>('string');
  const [initialValue, setInitialValue] = useState('');
  const [description, setDescription] = useState('');

  if (!currentDesign) {
    return (
      <Card className={cn('h-full flex items-center justify-center', className)}>
        <p className="text-gray-500 dark:text-gray-400">
          Create or load a design to manage state
        </p>
      </Card>
    );
  }

  const { globalState, components } = currentDesign;

  const resetForm = () => {
    setName('');
    setType('string');
    setInitialValue('');
    setDescription('');
    setEditingState(null);
  };

  const handleOpenAdd = () => {
    resetForm();
    setShowAddModal(true);
  };

  const handleOpenEdit = (state: GlobalState) => {
    setEditingState(state);
    setName(state.name);
    setType(state.type);
    setInitialValue(state.initialValue);
    setDescription(state.description || '');
    setShowAddModal(true);
  };

  const handleSave = () => {
    if (!name.trim()) return;

    if (editingState) {
      updateGlobalState(editingState.id, {
        name: name.trim(),
        type,
        initialValue,
        description: description.trim() || undefined,
      });
    } else {
      addGlobalState({
        name: name.trim(),
        type,
        initialValue,
        description: description.trim() || undefined,
      });
    }

    resetForm();
    setShowAddModal(false);
  };

  const handleDelete = (id: string) => {
    deleteGlobalState(id);
  };

  // Calculate prop drilling warnings
  const getPropDrillingChain = (stateId: string): { componentId: string; depth: number }[] => {
    const state = globalState.find((s) => s.id === stateId);
    if (!state) return [];

    const result: { componentId: string; depth: number }[] = [];

    const getDepth = (componentId: string): number => {
      const component = components[componentId];
      if (!component) return 0;
      if (!component.parentId) return 0;
      return 1 + getDepth(component.parentId);
    };

    state.consumers.forEach((consumerId) => {
      result.push({
        componentId: consumerId,
        depth: getDepth(consumerId),
      });
    });

    return result.sort((a, b) => a.depth - b.depth);
  };

  const hasPropDrilling = (stateId: string): boolean => {
    const chain = getPropDrillingChain(stateId);
    if (chain.length < 2) return false;

    const depths = chain.map((c) => c.depth);
    const maxDepth = Math.max(...depths);
    const minDepth = Math.min(...depths);

    // If there's a gap of 2+ levels between consumers, it might indicate prop drilling
    return maxDepth - minDepth >= 2;
  };

  return (
    <div className={cn('space-y-6', className)}>
      {/* Global State Section */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Database className="text-purple-500" size={20} />
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Global State
            </h2>
            <Badge variant="info" size="sm">
              {globalState.length}
            </Badge>
          </div>
          <Button size="sm" onClick={handleOpenAdd}>
            <Plus size={14} />
            <span className="ml-1">Add State</span>
          </Button>
        </div>

        {globalState.length === 0 ? (
          <Card className="text-center py-8">
            <Database className="mx-auto text-gray-400 mb-3" size={32} />
            <p className="text-gray-500 dark:text-gray-400 mb-4">
              No global state defined yet
            </p>
            <Button variant="outline" onClick={handleOpenAdd}>
              Add Your First State
            </Button>
          </Card>
        ) : (
          <div className="space-y-4">
            {globalState.map((state) => {
              const consumers = state.consumers
                .map((id) => components[id])
                .filter(Boolean);
              const showPropDrillingWarning = hasPropDrilling(state.id);

              return (
                <Card key={state.id} padding="md">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-gray-900 dark:text-white">
                          {state.name}
                        </h3>
                        <Badge variant="info" size="sm">
                          {state.type}
                        </Badge>
                        {showPropDrillingWarning && (
                          <Badge variant="warning" size="sm">
                            <AlertTriangle size={10} className="mr-1" />
                            Prop Drilling
                          </Badge>
                        )}
                      </div>
                      {state.description && (
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {state.description}
                        </p>
                      )}
                      <p className="text-xs text-gray-400 dark:text-gray-500 mt-1 font-mono">
                        Initial: {state.initialValue || 'undefined'}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleOpenEdit(state)}
                        className="p-1.5 text-gray-400 hover:text-blue-500 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        onClick={() => handleDelete(state.id)}
                        className="p-1.5 text-gray-400 hover:text-red-500 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  {/* Consumers */}
                  {consumers.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                      <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase mb-2">
                        Consumed by ({consumers.length})
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {consumers.map((component) => (
                          <button
                            key={component.id}
                            onClick={() => selectComponent(component.id)}
                            className="flex items-center gap-1 px-2 py-1 text-xs font-medium bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-full hover:bg-purple-200 dark:hover:bg-purple-900/50 transition-colors"
                          >
                            <ArrowRight size={10} />
                            {component.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Prop Drilling Warning */}
                  {showPropDrillingWarning && (
                    <div className="mt-3 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                      <div className="flex items-start gap-2">
                        <AlertTriangle
                          size={16}
                          className="text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-0.5"
                        />
                        <div>
                          <p className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                            Possible Prop Drilling Detected
                          </p>
                          <p className="text-xs text-yellow-700 dark:text-yellow-300 mt-1">
                            This state is consumed by components at different nesting levels.
                            Consider using Context or a state management library.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Local State Overview */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Local State Overview
        </h2>
        <div className="space-y-2">
          {Object.values(components)
            .filter((c) => c.localState.length > 0)
            .map((component) => (
              <button
                key={component.id}
                onClick={() => selectComponent(component.id)}
                className="w-full flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-left"
              >
                <div>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {component.name}
                  </span>
                  <div className="flex gap-1 mt-1">
                    {component.localState.map((state) => (
                      <Badge key={state.id} variant="success" size="sm">
                        {state.name}
                      </Badge>
                    ))}
                  </div>
                </div>
                <Badge variant="default" size="sm">
                  {component.localState.length} state{component.localState.length !== 1 && 's'}
                </Badge>
              </button>
            ))}
          {Object.values(components).filter((c) => c.localState.length > 0).length === 0 && (
            <p className="text-sm text-gray-500 text-center py-4">
              No components with local state
            </p>
          )}
        </div>
      </div>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => {
          setShowAddModal(false);
          resetForm();
        }}
        title={editingState ? 'Edit Global State' : 'Add Global State'}
      >
        <div className="space-y-4">
          <Input
            label="State Name"
            placeholder="e.g., user, cart, filters"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
          />
          <Select
            label="Type"
            options={stateTypes}
            value={type}
            onChange={(v) => setType(v as GlobalState['type'])}
          />
          <Input
            label="Initial Value"
            placeholder="e.g., null, [], {}"
            value={initialValue}
            onChange={(e) => setInitialValue(e.target.value)}
          />
          <Input
            label="Description (optional)"
            placeholder="What does this state represent?"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        <ModalFooter>
          <Button
            variant="ghost"
            onClick={() => {
              setShowAddModal(false);
              resetForm();
            }}
          >
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={!name.trim()}>
            {editingState ? 'Save Changes' : 'Add State'}
          </Button>
        </ModalFooter>
      </Modal>
    </div>
  );
}
