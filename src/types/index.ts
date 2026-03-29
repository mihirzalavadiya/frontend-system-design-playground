// Core Types for Frontend System Design Playground

export interface Problem {
  id: string;
  title: string;
  description: string;
  requirements: string[];
  scale: {
    users: string;
    traffic: string;
    dataSize?: string;
  };
  createdAt: number;
  updatedAt: number;
}

export interface ComponentProp {
  id: string;
  name: string;
  type: 'string' | 'number' | 'boolean' | 'array' | 'object' | 'function' | 'node';
  required: boolean;
  defaultValue?: string;
  description?: string;
}

export interface ComponentState {
  id: string;
  name: string;
  type: 'string' | 'number' | 'boolean' | 'array' | 'object';
  initialValue: string;
  description?: string;
}

export interface ComponentNode {
  id: string;
  name: string;
  type: 'container' | 'header' | 'card' | 'list' | 'filter' | 'form' | 'button' | 'input' | 'modal' | 'custom';
  props: ComponentProp[];
  localState: ComponentState[];
  consumesGlobalState: string[];
  children: string[]; // IDs of child components
  parentId: string | null;
  position: { x: number; y: number };
  collapsed?: boolean;
}

export interface GlobalState {
  id: string;
  name: string;
  type: 'string' | 'number' | 'boolean' | 'array' | 'object';
  initialValue: string;
  description?: string;
  consumers: string[]; // Component IDs that consume this state
}

export interface PerformanceIssue {
  id: string;
  componentId: string;
  type: 'unnecessary-rerender' | 'too-many-props' | 'deep-nesting' | 'prop-drilling' | 'large-state';
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  suggestion: string;
  estimatedRerenders?: number;
}

export interface Design {
  id: string;
  name: string;
  problem: Problem | null;
  components: Record<string, ComponentNode>;
  rootComponentId: string | null;
  globalState: GlobalState[];
  createdAt: number;
  updatedAt: number;
  thumbnail?: string;
}

export interface Template {
  id: string;
  name: string;
  description: string;
  category: 'e-commerce' | 'streaming' | 'social' | 'productivity' | 'other';
  design: Omit<Design, 'id' | 'createdAt' | 'updatedAt'>;
  thumbnail?: string;
}

export type ThemeMode = 'light' | 'dark' | 'system';

export interface AppState {
  // Current design state
  currentDesign: Design | null;
  designs: Design[];

  // UI state
  selectedComponentId: string | null;
  expandedNodes: Set<string>;
  sidebarTab: 'components' | 'state' | 'performance' | 'code';
  theme: ThemeMode;

  // Actions
  setCurrentDesign: (design: Design | null) => void;
  createNewDesign: (name: string) => void;
  updateDesign: (updates: Partial<Design>) => void;
  saveDesign: () => Promise<void>;
  loadDesign: (id: string) => Promise<void>;
  deleteDesign: (id: string) => Promise<void>;
  loadAllDesigns: () => Promise<void>;

  // Problem actions
  setProblem: (problem: Problem | null) => void;
  updateProblem: (updates: Partial<Problem>) => void;

  // Component actions
  addComponent: (component: Omit<ComponentNode, 'id'>) => string;
  updateComponent: (id: string, updates: Partial<ComponentNode>) => void;
  deleteComponent: (id: string) => void;
  moveComponent: (id: string, newParentId: string | null, index?: number) => void;
  setRootComponent: (id: string) => void;
  selectComponent: (id: string | null) => void;
  toggleNodeExpanded: (id: string) => void;

  // State management actions
  addGlobalState: (state: Omit<GlobalState, 'id' | 'consumers'>) => string;
  updateGlobalState: (id: string, updates: Partial<GlobalState>) => void;
  deleteGlobalState: (id: string) => void;
  connectStateToComponent: (stateId: string, componentId: string) => void;
  disconnectStateFromComponent: (stateId: string, componentId: string) => void;

  // UI actions
  setSidebarTab: (tab: 'components' | 'state' | 'performance' | 'code') => void;
  setTheme: (theme: ThemeMode) => void;

  // Import/Export
  exportDesign: () => string;
  importDesign: (json: string) => void;
}

export interface GeneratedCode {
  filename: string;
  content: string;
  language: 'tsx' | 'ts' | 'css';
}
