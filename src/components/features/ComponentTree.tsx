import React from 'react';
import {
  DndContext,
  DragOverlay,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useStore } from '@/store/useStore';
import { ComponentNode } from '@/types';
import { cn } from '@/utils/cn';
import {
  ChevronRight,
  ChevronDown,
  Box,
  Layout,
  CreditCard,
  List,
  Filter,
  Square,
  Type,
  MousePointer,
  Layers,
  GripVertical,
} from 'lucide-react';

const componentIcons: Record<ComponentNode['type'], React.ReactNode> = {
  container: <Layers size={14} />,
  header: <Layout size={14} />,
  card: <CreditCard size={14} />,
  list: <List size={14} />,
  filter: <Filter size={14} />,
  form: <Square size={14} />,
  button: <MousePointer size={14} />,
  input: <Type size={14} />,
  modal: <Box size={14} />,
  custom: <Box size={14} />,
};

const componentColors: Record<ComponentNode['type'], string> = {
  container: 'text-purple-500',
  header: 'text-blue-500',
  card: 'text-green-500',
  list: 'text-orange-500',
  filter: 'text-yellow-500',
  form: 'text-pink-500',
  button: 'text-red-500',
  input: 'text-cyan-500',
  modal: 'text-indigo-500',
  custom: 'text-gray-500',
};

interface TreeNodeProps {
  component: ComponentNode;
  depth: number;
  components: Record<string, ComponentNode>;
}

function SortableTreeNode({ component, depth, components }: TreeNodeProps) {
  const {
    selectedComponentId,
    selectComponent,
    expandedNodes,
    toggleNodeExpanded,
  } = useStore();

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: component.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const isSelected = selectedComponentId === component.id;
  const isExpanded = expandedNodes.has(component.id);
  const hasChildren = component.children.length > 0;

  const childComponents = component.children
    .map((id) => components[id])
    .filter(Boolean);

  return (
    <div ref={setNodeRef} style={style}>
      <div
        className={cn(
          'flex items-center gap-1 py-1.5 px-2 rounded-lg cursor-pointer transition-colors group',
          isSelected
            ? 'bg-blue-100 dark:bg-blue-900/40 text-blue-900 dark:text-blue-100'
            : 'hover:bg-gray-100 dark:hover:bg-gray-700/50 text-gray-700 dark:text-gray-300',
          isDragging && 'opacity-50'
        )}
        style={{ paddingLeft: `${depth * 16 + 8}px` }}
        onClick={() => selectComponent(component.id)}
      >
        {/* Drag handle */}
        <div
          {...attributes}
          {...listeners}
          className="opacity-0 group-hover:opacity-100 cursor-grab text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-opacity"
        >
          <GripVertical size={12} />
        </div>

        {/* Expand/Collapse */}
        {hasChildren ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleNodeExpanded(component.id);
            }}
            className="p-0.5 hover:bg-gray-200 dark:hover:bg-gray-600 rounded"
          >
            {isExpanded ? (
              <ChevronDown size={14} />
            ) : (
              <ChevronRight size={14} />
            )}
          </button>
        ) : (
          <span className="w-5" />
        )}

        {/* Icon */}
        <span className={componentColors[component.type]}>
          {componentIcons[component.type]}
        </span>

        {/* Name */}
        <span className="text-sm font-medium truncate">{component.name}</span>

        {/* Badge for state/props count */}
        <div className="ml-auto flex gap-1">
          {component.props.length > 0 && (
            <span className="text-xs px-1.5 py-0.5 bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 rounded">
              {component.props.length}P
            </span>
          )}
          {component.localState.length > 0 && (
            <span className="text-xs px-1.5 py-0.5 bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-300 rounded">
              {component.localState.length}S
            </span>
          )}
          {component.consumesGlobalState.length > 0 && (
            <span className="text-xs px-1.5 py-0.5 bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-300 rounded">
              {component.consumesGlobalState.length}G
            </span>
          )}
        </div>
      </div>

      {/* Children */}
      {isExpanded && hasChildren && (
        <SortableContext
          items={component.children}
          strategy={verticalListSortingStrategy}
        >
          {childComponents.map((child) => (
            <SortableTreeNode
              key={child.id}
              component={child}
              depth={depth + 1}
              components={components}
            />
          ))}
        </SortableContext>
      )}
    </div>
  );
}

interface ComponentTreeProps {
  className?: string;
}

export function ComponentTree({ className }: ComponentTreeProps) {
  const { currentDesign, moveComponent } = useStore();
  const [activeId, setActiveId] = React.useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  if (!currentDesign) {
    return (
      <div className={cn('p-4 text-center text-gray-500', className)}>
        Create or load a design to view components
      </div>
    );
  }

  const { components, rootComponentId } = currentDesign;

  // Get root level components
  const rootComponents = rootComponentId
    ? [components[rootComponentId]].filter(Boolean)
    : Object.values(components).filter((c) => !c.parentId);

  if (rootComponents.length === 0) {
    return (
      <div className={cn('p-4 text-center text-gray-500', className)}>
        No components yet. Add a component to get started.
      </div>
    );
  }

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (over && active.id !== over.id) {
      const activeComponent = components[active.id as string];
      const overComponent = components[over.id as string];

      if (activeComponent && overComponent) {
        // Move to new parent
        moveComponent(
          active.id as string,
          overComponent.parentId,
          undefined
        );
      }
    }
  };

  const activeComponent = activeId ? components[activeId] : null;

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className={cn('py-2', className)}>
        <SortableContext
          items={rootComponents.map((c) => c.id)}
          strategy={verticalListSortingStrategy}
        >
          {rootComponents.map((component) => (
            <SortableTreeNode
              key={component.id}
              component={component}
              depth={0}
              components={components}
            />
          ))}
        </SortableContext>
      </div>

      <DragOverlay>
        {activeComponent ? (
          <div className="bg-white dark:bg-gray-800 shadow-lg rounded-lg px-3 py-2 flex items-center gap-2">
            <span className={componentColors[activeComponent.type]}>
              {componentIcons[activeComponent.type]}
            </span>
            <span className="text-sm font-medium">{activeComponent.name}</span>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
