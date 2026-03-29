import { create } from 'zustand';
import { nanoid } from 'nanoid';
import {
  Design,
  Problem,
  ComponentNode,
  GlobalState,
  ThemeMode,
  AppState
} from '@/types';
import { db } from '@/utils/db';

const createEmptyDesign = (name: string): Design => ({
  id: nanoid(),
  name,
  problem: null,
  components: {},
  rootComponentId: null,
  globalState: [],
  createdAt: Date.now(),
  updatedAt: Date.now(),
});

export const useStore = create<AppState>((set, get) => ({
  // Initial state
  currentDesign: null,
  designs: [],
  selectedComponentId: null,
  expandedNodes: new Set<string>(),
  sidebarTab: 'components',
  theme: 'dark',

  // Design actions
  setCurrentDesign: (design) => set({ currentDesign: design }),

  createNewDesign: (name) => {
    const design = createEmptyDesign(name);
    set({ currentDesign: design, selectedComponentId: null });
  },

  updateDesign: (updates) => {
    const { currentDesign } = get();
    if (!currentDesign) return;

    const updatedDesign = {
      ...currentDesign,
      ...updates,
      updatedAt: Date.now(),
    };
    set({ currentDesign: updatedDesign });
  },

  saveDesign: async () => {
    const { currentDesign, designs } = get();
    if (!currentDesign) return;

    await db.save(currentDesign);

    const existingIndex = designs.findIndex((d) => d.id === currentDesign.id);
    if (existingIndex >= 0) {
      const newDesigns = [...designs];
      newDesigns[existingIndex] = currentDesign;
      set({ designs: newDesigns });
    } else {
      set({ designs: [...designs, currentDesign] });
    }
  },

  loadDesign: async (id) => {
    const design = await db.get(id);
    if (design) {
      set({ currentDesign: design, selectedComponentId: null });
    }
  },

  deleteDesign: async (id) => {
    await db.delete(id);
    const { designs, currentDesign } = get();
    set({
      designs: designs.filter((d) => d.id !== id),
      currentDesign: currentDesign?.id === id ? null : currentDesign,
    });
  },

  loadAllDesigns: async () => {
    const designs = await db.getAll();
    set({ designs: designs.sort((a, b) => b.updatedAt - a.updatedAt) });
  },

  // Problem actions
  setProblem: (problem) => {
    const { currentDesign } = get();
    if (!currentDesign) return;

    set({
      currentDesign: {
        ...currentDesign,
        problem,
        updatedAt: Date.now(),
      },
    });
  },

  updateProblem: (updates) => {
    const { currentDesign } = get();
    if (!currentDesign || !currentDesign.problem) return;

    set({
      currentDesign: {
        ...currentDesign,
        problem: {
          ...currentDesign.problem,
          ...updates,
          updatedAt: Date.now(),
        },
        updatedAt: Date.now(),
      },
    });
  },

  // Component actions
  addComponent: (component) => {
    const { currentDesign } = get();
    if (!currentDesign) return '';

    const id = nanoid();
    const newComponent: ComponentNode = {
      ...component,
      id,
    };

    const updatedComponents = {
      ...currentDesign.components,
      [id]: newComponent,
    };

    // If component has a parent, add to parent's children
    if (component.parentId && currentDesign.components[component.parentId]) {
      const parent = currentDesign.components[component.parentId];
      updatedComponents[component.parentId] = {
        ...parent,
        children: [...parent.children, id],
      };
    }

    set({
      currentDesign: {
        ...currentDesign,
        components: updatedComponents,
        rootComponentId: currentDesign.rootComponentId || id,
        updatedAt: Date.now(),
      },
    });

    return id;
  },

  updateComponent: (id, updates) => {
    const { currentDesign } = get();
    if (!currentDesign || !currentDesign.components[id]) return;

    set({
      currentDesign: {
        ...currentDesign,
        components: {
          ...currentDesign.components,
          [id]: {
            ...currentDesign.components[id],
            ...updates,
          },
        },
        updatedAt: Date.now(),
      },
    });
  },

  deleteComponent: (id) => {
    const { currentDesign, selectedComponentId } = get();
    if (!currentDesign || !currentDesign.components[id]) return;

    const component = currentDesign.components[id];
    const updatedComponents = { ...currentDesign.components };

    // Recursively delete all children
    const deleteRecursive = (componentId: string) => {
      const comp = updatedComponents[componentId];
      if (comp) {
        comp.children.forEach(deleteRecursive);
        delete updatedComponents[componentId];
      }
    };

    deleteRecursive(id);

    // Remove from parent's children
    if (component.parentId && updatedComponents[component.parentId]) {
      updatedComponents[component.parentId] = {
        ...updatedComponents[component.parentId],
        children: updatedComponents[component.parentId].children.filter((c) => c !== id),
      };
    }

    // Update global state consumers
    const updatedGlobalState = currentDesign.globalState.map((state) => ({
      ...state,
      consumers: state.consumers.filter((c) => !Object.keys(updatedComponents).includes(c) === false),
    }));

    set({
      currentDesign: {
        ...currentDesign,
        components: updatedComponents,
        rootComponentId: currentDesign.rootComponentId === id ? null : currentDesign.rootComponentId,
        globalState: updatedGlobalState,
        updatedAt: Date.now(),
      },
      selectedComponentId: selectedComponentId === id ? null : selectedComponentId,
    });
  },

  moveComponent: (id, newParentId, index) => {
    const { currentDesign } = get();
    if (!currentDesign || !currentDesign.components[id]) return;

    const component = currentDesign.components[id];
    const updatedComponents = { ...currentDesign.components };

    // Remove from old parent
    if (component.parentId && updatedComponents[component.parentId]) {
      updatedComponents[component.parentId] = {
        ...updatedComponents[component.parentId],
        children: updatedComponents[component.parentId].children.filter((c) => c !== id),
      };
    }

    // Add to new parent
    if (newParentId && updatedComponents[newParentId]) {
      const parent = updatedComponents[newParentId];
      const newChildren = [...parent.children];
      if (index !== undefined) {
        newChildren.splice(index, 0, id);
      } else {
        newChildren.push(id);
      }
      updatedComponents[newParentId] = {
        ...parent,
        children: newChildren,
      };
    }

    // Update component's parent
    updatedComponents[id] = {
      ...component,
      parentId: newParentId,
    };

    set({
      currentDesign: {
        ...currentDesign,
        components: updatedComponents,
        rootComponentId: newParentId === null ? id : currentDesign.rootComponentId,
        updatedAt: Date.now(),
      },
    });
  },

  setRootComponent: (id) => {
    const { currentDesign } = get();
    if (!currentDesign) return;

    set({
      currentDesign: {
        ...currentDesign,
        rootComponentId: id,
        updatedAt: Date.now(),
      },
    });
  },

  selectComponent: (id) => set({ selectedComponentId: id }),

  toggleNodeExpanded: (id) => {
    const { expandedNodes } = get();
    const newExpanded = new Set(expandedNodes);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    set({ expandedNodes: newExpanded });
  },

  // Global state actions
  addGlobalState: (state) => {
    const { currentDesign } = get();
    if (!currentDesign) return '';

    const id = nanoid();
    const newState: GlobalState = {
      ...state,
      id,
      consumers: [],
    };

    set({
      currentDesign: {
        ...currentDesign,
        globalState: [...currentDesign.globalState, newState],
        updatedAt: Date.now(),
      },
    });

    return id;
  },

  updateGlobalState: (id, updates) => {
    const { currentDesign } = get();
    if (!currentDesign) return;

    set({
      currentDesign: {
        ...currentDesign,
        globalState: currentDesign.globalState.map((state) =>
          state.id === id ? { ...state, ...updates } : state
        ),
        updatedAt: Date.now(),
      },
    });
  },

  deleteGlobalState: (id) => {
    const { currentDesign } = get();
    if (!currentDesign) return;

    // Remove state references from components
    const updatedComponents = { ...currentDesign.components };
    Object.keys(updatedComponents).forEach((componentId) => {
      const component = updatedComponents[componentId];
      if (component.consumesGlobalState.includes(id)) {
        updatedComponents[componentId] = {
          ...component,
          consumesGlobalState: component.consumesGlobalState.filter((s) => s !== id),
        };
      }
    });

    set({
      currentDesign: {
        ...currentDesign,
        globalState: currentDesign.globalState.filter((s) => s.id !== id),
        components: updatedComponents,
        updatedAt: Date.now(),
      },
    });
  },

  connectStateToComponent: (stateId, componentId) => {
    const { currentDesign } = get();
    if (!currentDesign) return;

    const component = currentDesign.components[componentId];
    const state = currentDesign.globalState.find((s) => s.id === stateId);
    if (!component || !state) return;

    set({
      currentDesign: {
        ...currentDesign,
        components: {
          ...currentDesign.components,
          [componentId]: {
            ...component,
            consumesGlobalState: [...new Set([...component.consumesGlobalState, stateId])],
          },
        },
        globalState: currentDesign.globalState.map((s) =>
          s.id === stateId
            ? { ...s, consumers: [...new Set([...s.consumers, componentId])] }
            : s
        ),
        updatedAt: Date.now(),
      },
    });
  },

  disconnectStateFromComponent: (stateId, componentId) => {
    const { currentDesign } = get();
    if (!currentDesign) return;

    const component = currentDesign.components[componentId];
    const state = currentDesign.globalState.find((s) => s.id === stateId);
    if (!component || !state) return;

    set({
      currentDesign: {
        ...currentDesign,
        components: {
          ...currentDesign.components,
          [componentId]: {
            ...component,
            consumesGlobalState: component.consumesGlobalState.filter((s) => s !== stateId),
          },
        },
        globalState: currentDesign.globalState.map((s) =>
          s.id === stateId
            ? { ...s, consumers: s.consumers.filter((c) => c !== componentId) }
            : s
        ),
        updatedAt: Date.now(),
      },
    });
  },

  // UI actions
  setSidebarTab: (tab) => set({ sidebarTab: tab }),
  setTheme: (theme) => {
    set({ theme });
    if (typeof window !== 'undefined') {
      localStorage.setItem('theme', theme);
    }
  },

  // Import/Export
  exportDesign: () => {
    const { currentDesign } = get();
    if (!currentDesign) return '';
    return JSON.stringify(currentDesign, null, 2);
  },

  importDesign: (json) => {
    try {
      const design = JSON.parse(json) as Design;
      design.id = nanoid(); // Generate new ID
      design.createdAt = Date.now();
      design.updatedAt = Date.now();
      set({ currentDesign: design });
    } catch (error) {
      console.error('Failed to import design:', error);
      throw new Error('Invalid JSON format');
    }
  },
}));
