import React, { useMemo } from 'react';
import { useStore } from '@/store/useStore';
import { PerformanceIssue, ComponentNode } from '@/types';
import { Card, Badge } from '@/components/ui';
import { cn } from '@/utils/cn';
import {
  AlertTriangle,
  AlertCircle,
  Info,
  Zap,
  RefreshCw,
  Layers,
  ArrowDownRight,
  CheckCircle,
} from 'lucide-react';

interface PerformanceAnalyzerProps {
  className?: string;
}

const severityConfig = {
  low: {
    color: 'text-blue-500',
    bg: 'bg-blue-50 dark:bg-blue-900/20',
    badge: 'info' as const,
    icon: Info,
  },
  medium: {
    color: 'text-yellow-500',
    bg: 'bg-yellow-50 dark:bg-yellow-900/20',
    badge: 'warning' as const,
    icon: AlertCircle,
  },
  high: {
    color: 'text-orange-500',
    bg: 'bg-orange-50 dark:bg-orange-900/20',
    badge: 'warning' as const,
    icon: AlertTriangle,
  },
  critical: {
    color: 'text-red-500',
    bg: 'bg-red-50 dark:bg-red-900/20',
    badge: 'danger' as const,
    icon: AlertTriangle,
  },
};

export function PerformanceAnalyzer({ className }: PerformanceAnalyzerProps) {
  const { currentDesign, selectComponent } = useStore();

  const issues = useMemo<PerformanceIssue[]>(() => {
    if (!currentDesign) return [];

    const { components, globalState } = currentDesign;
    const componentList = Object.values(components);
    const issues: PerformanceIssue[] = [];

    // Helper function to calculate component depth
    const getDepth = (componentId: string, visited = new Set<string>()): number => {
      if (visited.has(componentId)) return 0;
      visited.add(componentId);

      const component = components[componentId];
      if (!component || !component.parentId) return 0;
      return 1 + getDepth(component.parentId, visited);
    };

    // Helper function to count descendants
    const countDescendants = (componentId: string): number => {
      const component = components[componentId];
      if (!component) return 0;
      return component.children.reduce(
        (sum, childId) => sum + 1 + countDescendants(childId),
        0
      );
    };

    componentList.forEach((component) => {
      const depth = getDepth(component.id);
      const descendantCount = countDescendants(component.id);
      const globalStateCount = component.consumesGlobalState.length;
      const propsCount = component.props.length;
      const localStateCount = component.localState.length;

      // Check for deeply nested components
      if (depth >= 5) {
        issues.push({
          id: `${component.id}-deep-nesting`,
          componentId: component.id,
          type: 'deep-nesting',
          severity: depth >= 8 ? 'critical' : depth >= 6 ? 'high' : 'medium',
          message: `Component "${component.name}" is nested ${depth} levels deep`,
          suggestion:
            'Consider flattening the component hierarchy or using composition patterns to reduce nesting depth.',
          estimatedRerenders: depth * 2,
        });
      }

      // Check for too many props
      if (propsCount >= 8) {
        issues.push({
          id: `${component.id}-too-many-props`,
          componentId: component.id,
          type: 'too-many-props',
          severity: propsCount >= 15 ? 'critical' : propsCount >= 10 ? 'high' : 'medium',
          message: `Component "${component.name}" has ${propsCount} props`,
          suggestion:
            'Consider grouping related props into objects, using composition, or splitting into smaller components.',
        });
      }

      // Check for potential re-renders due to global state
      if (globalStateCount >= 3) {
        const estimatedRerenders = globalStateCount * 10 + descendantCount * 5;
        issues.push({
          id: `${component.id}-unnecessary-rerender`,
          componentId: component.id,
          type: 'unnecessary-rerender',
          severity:
            estimatedRerenders >= 100
              ? 'critical'
              : estimatedRerenders >= 50
              ? 'high'
              : 'medium',
          message: `Component "${component.name}" subscribes to ${globalStateCount} global states`,
          suggestion:
            'Consider splitting into smaller components that each subscribe to fewer states, or use selectors to pick only needed data.',
          estimatedRerenders,
        });
      }

      // Check for prop drilling potential
      if (depth >= 3 && globalStateCount === 0 && propsCount >= 3) {
        // Component is deep but doesn't use global state, might be receiving props from ancestors
        const ancestorWithState = findAncestorWithGlobalState(component.id, components);
        if (ancestorWithState) {
          issues.push({
            id: `${component.id}-prop-drilling`,
            componentId: component.id,
            type: 'prop-drilling',
            severity: depth >= 5 ? 'high' : 'medium',
            message: `Potential prop drilling to "${component.name}" through ${depth} levels`,
            suggestion:
              'Consider using Context API, Zustand, or Redux to avoid passing props through intermediate components.',
          });
        }
      }

      // Check for large local state
      if (localStateCount >= 5) {
        issues.push({
          id: `${component.id}-large-state`,
          componentId: component.id,
          type: 'large-state',
          severity: localStateCount >= 10 ? 'high' : 'medium',
          message: `Component "${component.name}" has ${localStateCount} local state variables`,
          suggestion:
            'Consider using useReducer for complex state, or extract some state to a custom hook.',
        });
      }

      // Check for components with many children that might cause list rendering issues
      if (component.children.length >= 10) {
        issues.push({
          id: `${component.id}-many-children`,
          componentId: component.id,
          type: 'unnecessary-rerender',
          severity: component.children.length >= 20 ? 'high' : 'medium',
          message: `Component "${component.name}" has ${component.children.length} direct children`,
          suggestion:
            'Consider using virtualization (react-window, react-virtualized) for large lists, or pagination.',
          estimatedRerenders: component.children.length * 2,
        });
      }
    });

    // Check global state subscriptions
    globalState.forEach((state) => {
      if (state.consumers.length >= 5) {
        issues.push({
          id: `global-${state.id}-many-consumers`,
          componentId: state.consumers[0], // Just link to first consumer
          type: 'unnecessary-rerender',
          severity: state.consumers.length >= 10 ? 'high' : 'medium',
          message: `Global state "${state.name}" has ${state.consumers.length} consumers`,
          suggestion:
            'Consider using selectors or splitting the state to reduce the impact of updates.',
          estimatedRerenders: state.consumers.length * 5,
        });
      }
    });

    return issues.sort((a, b) => {
      const severityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
      return severityOrder[a.severity] - severityOrder[b.severity];
    });
  }, [currentDesign]);

  if (!currentDesign) {
    return (
      <Card className={cn('h-full flex items-center justify-center', className)}>
        <p className="text-gray-500 dark:text-gray-400">
          Create or load a design to analyze performance
        </p>
      </Card>
    );
  }

  const criticalCount = issues.filter((i) => i.severity === 'critical').length;
  const highCount = issues.filter((i) => i.severity === 'high').length;
  const mediumCount = issues.filter((i) => i.severity === 'medium').length;
  const lowCount = issues.filter((i) => i.severity === 'low').length;

  return (
    <div className={cn('space-y-6', className)}>
      {/* Summary */}
      <div className="grid grid-cols-4 gap-3">
        <Card padding="sm" className="text-center">
          <p className="text-2xl font-bold text-red-500">{criticalCount}</p>
          <p className="text-xs text-gray-500 uppercase">Critical</p>
        </Card>
        <Card padding="sm" className="text-center">
          <p className="text-2xl font-bold text-orange-500">{highCount}</p>
          <p className="text-xs text-gray-500 uppercase">High</p>
        </Card>
        <Card padding="sm" className="text-center">
          <p className="text-2xl font-bold text-yellow-500">{mediumCount}</p>
          <p className="text-xs text-gray-500 uppercase">Medium</p>
        </Card>
        <Card padding="sm" className="text-center">
          <p className="text-2xl font-bold text-blue-500">{lowCount}</p>
          <p className="text-xs text-gray-500 uppercase">Low</p>
        </Card>
      </div>

      {/* Overall Score */}
      <Card>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Zap
              className={cn(
                issues.length === 0
                  ? 'text-green-500'
                  : criticalCount > 0
                  ? 'text-red-500'
                  : highCount > 0
                  ? 'text-orange-500'
                  : 'text-yellow-500'
              )}
              size={24}
            />
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white">
                Performance Score
              </h3>
              <p className="text-sm text-gray-500">
                {issues.length === 0
                  ? 'No issues detected'
                  : `${issues.length} potential issue${issues.length !== 1 ? 's' : ''} found`}
              </p>
            </div>
          </div>
          <div
            className={cn(
              'text-4xl font-bold',
              issues.length === 0
                ? 'text-green-500'
                : criticalCount > 0
                ? 'text-red-500'
                : highCount > 0
                ? 'text-orange-500'
                : 'text-yellow-500'
            )}
          >
            {Math.max(0, 100 - criticalCount * 25 - highCount * 15 - mediumCount * 5 - lowCount * 2)}
          </div>
        </div>
      </Card>

      {/* Issues List */}
      {issues.length === 0 ? (
        <Card className="text-center py-8">
          <CheckCircle className="mx-auto text-green-500 mb-3" size={48} />
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            Looking Good!
          </h3>
          <p className="text-gray-500 dark:text-gray-400">
            No performance issues detected in your architecture.
          </p>
        </Card>
      ) : (
        <div className="space-y-3">
          <h3 className="font-semibold text-gray-900 dark:text-white">
            Issues & Suggestions
          </h3>
          {issues.map((issue) => {
            const config = severityConfig[issue.severity];
            const Icon = config.icon;
            const component = currentDesign.components[issue.componentId];

            return (
              <Card
                key={issue.id}
                className={cn('cursor-pointer', config.bg)}
                padding="md"
                hover
                onClick={() => selectComponent(issue.componentId)}
              >
                <div className="flex items-start gap-3">
                  <Icon className={cn(config.color, 'flex-shrink-0 mt-0.5')} size={20} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant={config.badge} size="sm">
                        {issue.severity}
                      </Badge>
                      <Badge variant="default" size="sm">
                        {issue.type.replace(/-/g, ' ')}
                      </Badge>
                      {issue.estimatedRerenders && (
                        <span className="flex items-center gap-1 text-xs text-gray-500">
                          <RefreshCw size={10} />
                          ~{issue.estimatedRerenders} re-renders
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white mb-1">
                      {issue.message}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      {issue.suggestion}
                    </p>
                    {component && (
                      <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
                        Click to view component: {component.name}
                      </p>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Legend */}
      <Card padding="sm">
        <h4 className="text-xs font-semibold text-gray-500 uppercase mb-3">
          Issue Types
        </h4>
        <div className="grid grid-cols-2 gap-2 text-xs text-gray-600 dark:text-gray-400">
          <div className="flex items-center gap-2">
            <RefreshCw size={12} />
            <span>Unnecessary re-renders</span>
          </div>
          <div className="flex items-center gap-2">
            <Layers size={12} />
            <span>Deep nesting</span>
          </div>
          <div className="flex items-center gap-2">
            <ArrowDownRight size={12} />
            <span>Prop drilling</span>
          </div>
          <div className="flex items-center gap-2">
            <AlertCircle size={12} />
            <span>Too many props/state</span>
          </div>
        </div>
      </Card>
    </div>
  );
}

// Helper function to find ancestor with global state
function findAncestorWithGlobalState(
  componentId: string,
  components: Record<string, ComponentNode>
): string | null {
  const component = components[componentId];
  if (!component || !component.parentId) return null;

  const parent = components[component.parentId];
  if (!parent) return null;

  if (parent.consumesGlobalState.length > 0) {
    return parent.id;
  }

  return findAncestorWithGlobalState(parent.id, components);
}
