import React, { useState } from 'react';
import { useStore } from '@/store/useStore';
import { ComponentNode } from '@/types';
import { Modal, ModalFooter, Button, Input, Select, Card } from '@/components/ui';
import { cn } from '@/utils/cn';
import {
  Layers,
  Layout,
  CreditCard,
  List,
  Filter,
  Square,
  MousePointer,
  Type,
  Box,
} from 'lucide-react';

const componentTypeOptions: {
  value: ComponentNode['type'];
  label: string;
  icon: React.ReactNode;
  description: string;
}[] = [
  {
    value: 'container',
    label: 'Container',
    icon: <Layers size={24} />,
    description: 'A wrapper component for grouping elements',
  },
  {
    value: 'header',
    label: 'Header',
    icon: <Layout size={24} />,
    description: 'Top navigation or header section',
  },
  {
    value: 'card',
    label: 'Card',
    icon: <CreditCard size={24} />,
    description: 'A card component for content display',
  },
  {
    value: 'list',
    label: 'List',
    icon: <List size={24} />,
    description: 'A list component for displaying items',
  },
  {
    value: 'filter',
    label: 'Filter',
    icon: <Filter size={24} />,
    description: 'Filter controls for data filtering',
  },
  {
    value: 'form',
    label: 'Form',
    icon: <Square size={24} />,
    description: 'Form container for user input',
  },
  {
    value: 'button',
    label: 'Button',
    icon: <MousePointer size={24} />,
    description: 'Interactive button element',
  },
  {
    value: 'input',
    label: 'Input',
    icon: <Type size={24} />,
    description: 'Input field for user data entry',
  },
  {
    value: 'modal',
    label: 'Modal',
    icon: <Box size={24} />,
    description: 'Modal/dialog overlay component',
  },
  {
    value: 'custom',
    label: 'Custom',
    icon: <Box size={24} />,
    description: 'Custom component type',
  },
];

interface AddComponentModalProps {
  isOpen: boolean;
  onClose: () => void;
  parentId?: string | null;
}

export function AddComponentModal({
  isOpen,
  onClose,
  parentId = null,
}: AddComponentModalProps) {
  const { addComponent, currentDesign, selectComponent, toggleNodeExpanded } = useStore();
  const [name, setName] = useState('');
  const [selectedType, setSelectedType] = useState<ComponentNode['type']>('container');

  const handleAdd = () => {
    if (!name.trim()) return;

    const componentId = addComponent({
      name: name.trim(),
      type: selectedType,
      props: [],
      localState: [],
      consumesGlobalState: [],
      children: [],
      parentId,
      position: { x: 0, y: 0 },
    });

    // Expand parent if adding to a parent
    if (parentId) {
      toggleNodeExpanded(parentId);
    }

    // Select the new component
    selectComponent(componentId);

    // Reset and close
    setName('');
    setSelectedType('container');
    onClose();
  };

  const parentComponent = parentId && currentDesign?.components[parentId];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add Component"
      size="lg"
    >
      <div className="space-y-6">
        {parentComponent && (
          <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <p className="text-sm text-blue-700 dark:text-blue-300">
              Adding child component to <strong>{parentComponent.name}</strong>
            </p>
          </div>
        )}

        <Input
          label="Component Name"
          placeholder="e.g., RestaurantCard, SearchFilter"
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoFocus
        />

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
            Component Type
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {componentTypeOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => setSelectedType(option.value)}
                className={cn(
                  'flex flex-col items-center p-4 rounded-xl border-2 transition-all',
                  selectedType === option.value
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30'
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                )}
              >
                <div
                  className={cn(
                    'mb-2',
                    selectedType === option.value
                      ? 'text-blue-500'
                      : 'text-gray-500 dark:text-gray-400'
                  )}
                >
                  {option.icon}
                </div>
                <span
                  className={cn(
                    'text-sm font-medium',
                    selectedType === option.value
                      ? 'text-blue-700 dark:text-blue-300'
                      : 'text-gray-700 dark:text-gray-300'
                  )}
                >
                  {option.label}
                </span>
              </button>
            ))}
          </div>
          <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
            {componentTypeOptions.find((o) => o.value === selectedType)?.description}
          </p>
        </div>
      </div>

      <ModalFooter>
        <Button variant="ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={handleAdd} disabled={!name.trim()}>
          Add Component
        </Button>
      </ModalFooter>
    </Modal>
  );
}
