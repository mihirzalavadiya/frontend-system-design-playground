import React, { useState, useEffect } from 'react';
import { useStore } from '@/store/useStore';
import { ComponentNode, ComponentProp, ComponentState } from '@/types';
import { Button, Card, CardHeader, CardTitle, Input, Select, Badge } from '@/components/ui';
import { cn } from '@/utils/cn';
import { Plus, X, Trash2, ArrowRight } from 'lucide-react';
import { nanoid } from 'nanoid';

const componentTypes: { value: ComponentNode['type']; label: string }[] = [
  { value: 'container', label: 'Container' },
  { value: 'header', label: 'Header' },
  { value: 'card', label: 'Card' },
  { value: 'list', label: 'List' },
  { value: 'filter', label: 'Filter' },
  { value: 'form', label: 'Form' },
  { value: 'button', label: 'Button' },
  { value: 'input', label: 'Input' },
  { value: 'modal', label: 'Modal' },
  { value: 'custom', label: 'Custom' },
];

const propTypes: { value: ComponentProp['type']; label: string }[] = [
  { value: 'string', label: 'String' },
  { value: 'number', label: 'Number' },
  { value: 'boolean', label: 'Boolean' },
  { value: 'array', label: 'Array' },
  { value: 'object', label: 'Object' },
  { value: 'function', label: 'Function' },
  { value: 'node', label: 'React Node' },
];

const stateTypes: { value: ComponentState['type']; label: string }[] = [
  { value: 'string', label: 'String' },
  { value: 'number', label: 'Number' },
  { value: 'boolean', label: 'Boolean' },
  { value: 'array', label: 'Array' },
  { value: 'object', label: 'Object' },
];

interface ComponentEditorProps {
  className?: string;
}

export function ComponentEditor({ className }: ComponentEditorProps) {
  const {
    currentDesign,
    selectedComponentId,
    updateComponent,
    deleteComponent,
    connectStateToComponent,
    disconnectStateFromComponent,
  } = useStore();

  const component = selectedComponentId && currentDesign?.components[selectedComponentId];
  const globalStates = currentDesign?.globalState || [];

  // Local form state
  const [name, setName] = useState('');
  const [type, setType] = useState<ComponentNode['type']>('container');
  const [props, setProps] = useState<ComponentProp[]>([]);
  const [localState, setLocalState] = useState<ComponentState[]>([]);

  useEffect(() => {
    if (component) {
      setName(component.name);
      setType(component.type);
      setProps(component.props);
      setLocalState(component.localState);
    }
  }, [component]);

  if (!component) {
    return (
      <Card className={cn('h-full flex items-center justify-center', className)}>
        <p className="text-gray-500 dark:text-gray-400">
          Select a component to edit its properties
        </p>
      </Card>
    );
  }

  const handleSave = () => {
    updateComponent(component.id, {
      name,
      type,
      props,
      localState,
    });
  };

  const handleAddProp = () => {
    setProps([
      ...props,
      {
        id: nanoid(),
        name: '',
        type: 'string',
        required: false,
      },
    ]);
  };

  const handleUpdateProp = (index: number, updates: Partial<ComponentProp>) => {
    const newProps = [...props];
    newProps[index] = { ...newProps[index], ...updates };
    setProps(newProps);
  };

  const handleRemoveProp = (index: number) => {
    setProps(props.filter((_, i) => i !== index));
  };

  const handleAddState = () => {
    setLocalState([
      ...localState,
      {
        id: nanoid(),
        name: '',
        type: 'string',
        initialValue: '',
      },
    ]);
  };

  const handleUpdateState = (index: number, updates: Partial<ComponentState>) => {
    const newState = [...localState];
    newState[index] = { ...newState[index], ...updates };
    setLocalState(newState);
  };

  const handleRemoveState = (index: number) => {
    setLocalState(localState.filter((_, i) => i !== index));
  };

  const handleToggleGlobalState = (stateId: string) => {
    if (component.consumesGlobalState.includes(stateId)) {
      disconnectStateFromComponent(stateId, component.id);
    } else {
      connectStateToComponent(stateId, component.id);
    }
  };

  return (
    <Card className={cn('h-full overflow-auto', className)} padding="none">
      <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4 z-10">
        <div className="flex items-center justify-between">
          <CardTitle>Edit Component</CardTitle>
          <Button
            variant="danger"
            size="sm"
            onClick={() => deleteComponent(component.id)}
          >
            <Trash2 size={14} />
            <span className="ml-1">Delete</span>
          </Button>
        </div>
      </div>

      <div className="p-4 space-y-6">
        {/* Basic Info */}
        <div className="space-y-4">
          <Input
            label="Component Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., RestaurantCard"
          />
          <Select
            label="Component Type"
            options={componentTypes}
            value={type}
            onChange={(v) => setType(v as ComponentNode['type'])}
          />
        </div>

        {/* Props */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase">
              Props
            </h3>
            <Button variant="ghost" size="sm" onClick={handleAddProp}>
              <Plus size={14} />
              <span className="ml-1">Add</span>
            </Button>
          </div>

          <div className="space-y-3">
            {props.map((prop, index) => (
              <div
                key={prop.id}
                className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg space-y-2"
              >
                <div className="flex items-center gap-2">
                  <Input
                    placeholder="Prop name"
                    value={prop.name}
                    onChange={(e) =>
                      handleUpdateProp(index, { name: e.target.value })
                    }
                    className="flex-1"
                  />
                  <Select
                    options={propTypes}
                    value={prop.type}
                    onChange={(v) =>
                      handleUpdateProp(index, { type: v as ComponentProp['type'] })
                    }
                    className="w-32"
                  />
                  <button
                    onClick={() => handleRemoveProp(index)}
                    className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                  >
                    <X size={14} />
                  </button>
                </div>
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                    <input
                      type="checkbox"
                      checked={prop.required}
                      onChange={(e) =>
                        handleUpdateProp(index, { required: e.target.checked })
                      }
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    Required
                  </label>
                  <Input
                    placeholder="Default value"
                    value={prop.defaultValue || ''}
                    onChange={(e) =>
                      handleUpdateProp(index, { defaultValue: e.target.value })
                    }
                    className="flex-1 text-sm"
                  />
                </div>
              </div>
            ))}
            {props.length === 0 && (
              <p className="text-sm text-gray-500 text-center py-4">
                No props defined
              </p>
            )}
          </div>
        </div>

        {/* Local State */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase">
              Local State
            </h3>
            <Button variant="ghost" size="sm" onClick={handleAddState}>
              <Plus size={14} />
              <span className="ml-1">Add</span>
            </Button>
          </div>

          <div className="space-y-3">
            {localState.map((state, index) => (
              <div
                key={state.id}
                className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg space-y-2"
              >
                <div className="flex items-center gap-2">
                  <Input
                    placeholder="State name"
                    value={state.name}
                    onChange={(e) =>
                      handleUpdateState(index, { name: e.target.value })
                    }
                    className="flex-1"
                  />
                  <Select
                    options={stateTypes}
                    value={state.type}
                    onChange={(v) =>
                      handleUpdateState(index, { type: v as ComponentState['type'] })
                    }
                    className="w-32"
                  />
                  <button
                    onClick={() => handleRemoveState(index)}
                    className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                  >
                    <X size={14} />
                  </button>
                </div>
                <Input
                  placeholder="Initial value"
                  value={state.initialValue}
                  onChange={(e) =>
                    handleUpdateState(index, { initialValue: e.target.value })
                  }
                  className="text-sm"
                />
              </div>
            ))}
            {localState.length === 0 && (
              <p className="text-sm text-gray-500 text-center py-4">
                No local state defined
              </p>
            )}
          </div>
        </div>

        {/* Global State Connections */}
        {globalStates.length > 0 && (
          <div>
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase mb-3">
              Global State Subscriptions
            </h3>
            <div className="space-y-2">
              {globalStates.map((state) => {
                const isConnected = component.consumesGlobalState.includes(state.id);
                return (
                  <button
                    key={state.id}
                    onClick={() => handleToggleGlobalState(state.id)}
                    className={cn(
                      'w-full flex items-center justify-between p-3 rounded-lg border-2 transition-colors',
                      isConnected
                        ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20'
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                    )}
                  >
                    <div className="flex items-center gap-2">
                      <Badge variant={isConnected ? 'info' : 'default'} size="sm">
                        {state.type}
                      </Badge>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {state.name}
                      </span>
                    </div>
                    {isConnected && (
                      <ArrowRight size={14} className="text-purple-500" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Save Button */}
        <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
          <Button onClick={handleSave} className="w-full">
            Save Changes
          </Button>
        </div>
      </div>
    </Card>
  );
}
