import React, { useMemo, useState } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark, oneLight } from 'react-syntax-highlighter/dist/cjs/styles/prism';
import { useStore } from '@/store/useStore';
import { ComponentNode, GeneratedCode, GlobalState } from '@/types';
import { Card, Button, Badge, Tabs, TabPanel } from '@/components/ui';
import { cn } from '@/utils/cn';
import { Copy, Check, Download, FileCode, Code2 } from 'lucide-react';

interface CodeGeneratorProps {
  className?: string;
}

export function CodeGenerator({ className }: CodeGeneratorProps) {
  const { currentDesign, theme } = useStore();
  const [copiedFile, setCopiedFile] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('components');

  const generatedCode = useMemo<GeneratedCode[]>(() => {
    if (!currentDesign) return [];

    const { components, globalState, rootComponentId } = currentDesign;
    const files: GeneratedCode[] = [];

    // Generate store file if there's global state
    if (globalState.length > 0) {
      files.push({
        filename: 'store.ts',
        language: 'ts',
        content: generateStoreCode(globalState),
      });
    }

    // Generate component files
    Object.values(components).forEach((component) => {
      files.push({
        filename: `${component.name}.tsx`,
        language: 'tsx',
        content: generateComponentCode(component, components, globalState),
      });
    });

    // Generate App/main entry file
    if (rootComponentId && components[rootComponentId]) {
      files.push({
        filename: 'App.tsx',
        language: 'tsx',
        content: generateAppCode(components[rootComponentId], globalState.length > 0),
      });
    }

    // Generate types file
    if (Object.keys(components).length > 0) {
      files.push({
        filename: 'types.ts',
        language: 'ts',
        content: generateTypesCode(components),
      });
    }

    return files;
  }, [currentDesign]);

  const handleCopy = async (content: string, filename: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedFile(filename);
      setTimeout(() => setCopiedFile(null), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  const handleDownloadAll = () => {
    generatedCode.forEach((file) => {
      const blob = new Blob([file.content], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = file.filename;
      a.click();
      URL.revokeObjectURL(url);
    });
  };

  if (!currentDesign) {
    return (
      <Card className={cn('h-full flex items-center justify-center', className)}>
        <p className="text-gray-500 dark:text-gray-400">
          Create or load a design to generate code
        </p>
      </Card>
    );
  }

  if (Object.keys(currentDesign.components).length === 0) {
    return (
      <Card className={cn('h-full flex items-center justify-center', className)}>
        <div className="text-center">
          <Code2 className="mx-auto text-gray-400 mb-3" size={48} />
          <p className="text-gray-500 dark:text-gray-400">
            Add components to generate code
          </p>
        </div>
      </Card>
    );
  }

  const componentFiles = generatedCode.filter((f) =>
    f.filename.endsWith('.tsx') && f.filename !== 'App.tsx'
  );
  const utilityFiles = generatedCode.filter(
    (f) => f.filename.endsWith('.ts') || f.filename === 'App.tsx'
  );

  const tabs = [
    { id: 'components', label: 'Components', icon: <FileCode size={14} /> },
    { id: 'utilities', label: 'Utilities & Types', icon: <Code2 size={14} /> },
  ];

  return (
    <div className={cn('space-y-4', className)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Generated Code
          </h2>
          <p className="text-sm text-gray-500">
            {generatedCode.length} file{generatedCode.length !== 1 && 's'} generated
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={handleDownloadAll}>
          <Download size={14} />
          <span className="ml-1">Download All</span>
        </Button>
      </div>

      {/* Tabs */}
      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {/* Content */}
      <TabPanel>
        <div className="space-y-4">
          {(activeTab === 'components' ? componentFiles : utilityFiles).map((file) => (
            <Card key={file.filename} padding="none" className="overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2 bg-gray-100 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center gap-2">
                  <FileCode size={14} className="text-gray-500" />
                  <span className="font-mono text-sm text-gray-700 dark:text-gray-300">
                    {file.filename}
                  </span>
                  <Badge variant="default" size="sm">
                    {file.language}
                  </Badge>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleCopy(file.content, file.filename)}
                >
                  {copiedFile === file.filename ? (
                    <>
                      <Check size={14} className="text-green-500" />
                      <span className="ml-1 text-green-500">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy size={14} />
                      <span className="ml-1">Copy</span>
                    </>
                  )}
                </Button>
              </div>
              <div className="max-h-96 overflow-auto">
                <SyntaxHighlighter
                  language={file.language === 'tsx' ? 'tsx' : 'typescript'}
                  style={theme === 'dark' ? oneDark : oneLight}
                  customStyle={{
                    margin: 0,
                    padding: '1rem',
                    fontSize: '0.75rem',
                    lineHeight: '1.5',
                  }}
                  showLineNumbers
                >
                  {file.content}
                </SyntaxHighlighter>
              </div>
            </Card>
          ))}
        </div>
      </TabPanel>
    </div>
  );
}

// Helper functions for code generation

function generateStoreCode(globalState: GlobalState[]): string {
  const stateInterface = globalState
    .map((s) => `  ${s.name}: ${getTypeScriptType(s.type)};`)
    .join('\n');

  const initialState = globalState
    .map((s) => `  ${s.name}: ${s.initialValue || getDefaultValue(s.type)},`)
    .join('\n');

  const actions = globalState
    .map(
      (s) =>
        `  set${capitalize(s.name)}: (value: ${getTypeScriptType(s.type)}) => set({ ${s.name}: value }),`
    )
    .join('\n');

  return `import { create } from 'zustand';

interface AppState {
${stateInterface}
  // Actions
${globalState.map((s) => `  set${capitalize(s.name)}: (value: ${getTypeScriptType(s.type)}) => void;`).join('\n')}
}

export const useStore = create<AppState>((set) => ({
${initialState}
  // Actions
${actions}
}));
`;
}

function generateComponentCode(
  component: ComponentNode,
  allComponents: Record<string, ComponentNode>,
  globalState: GlobalState[]
): string {
  const hasProps = component.props.length > 0;
  const hasLocalState = component.localState.length > 0;
  const hasGlobalState = component.consumesGlobalState.length > 0;
  const hasChildren = component.children.length > 0;

  const imports: string[] = ["import React from 'react';"];

  if (hasLocalState) {
    imports[0] = "import React, { useState } from 'react';";
  }

  if (hasGlobalState) {
    imports.push("import { useStore } from './store';");
  }

  // Child component imports
  component.children.forEach((childId) => {
    const child = allComponents[childId];
    if (child) {
      imports.push(`import { ${child.name} } from './${child.name}';`);
    }
  });

  // Props interface
  let propsInterface = '';
  if (hasProps) {
    const propsContent = component.props
      .map((p) => {
        const optional = p.required ? '' : '?';
        return `  ${p.name}${optional}: ${getTypeScriptType(p.type)};`;
      })
      .join('\n');
    propsInterface = `\ninterface ${component.name}Props {\n${propsContent}\n}\n`;
  }

  // Component body
  const propsParam = hasProps ? `{ ${component.props.map((p) => p.name).join(', ')} }: ${component.name}Props` : '';

  // Local state declarations
  const localStateDeclarations = component.localState
    .map((s) => {
      const defaultValue = s.initialValue || getDefaultValue(s.type);
      return `  const [${s.name}, set${capitalize(s.name)}] = useState<${getTypeScriptType(s.type)}>(${defaultValue});`;
    })
    .join('\n');

  // Global state subscriptions
  const globalStateUsage = component.consumesGlobalState
    .map((stateId) => {
      const state = globalState.find((s) => s.id === stateId);
      if (!state) return '';
      return `  const ${state.name} = useStore((state) => state.${state.name});`;
    })
    .filter(Boolean)
    .join('\n');

  // Children rendering
  const childrenRender = component.children
    .map((childId) => {
      const child = allComponents[childId];
      if (!child) return '';
      return `        <${child.name} />`;
    })
    .filter(Boolean)
    .join('\n');

  const componentBody = `
${localStateDeclarations}
${globalStateUsage}

  return (
    <div className="${component.name.toLowerCase()}">
      {/* ${component.name} Component */}
${childrenRender || '      {/* Add content here */}'}
    </div>
  );`;

  return `${imports.join('\n')}
${propsInterface}
export function ${component.name}(${propsParam}) {${componentBody}
}
`;
}

function generateAppCode(rootComponent: ComponentNode, hasStore: boolean): string {
  const imports = ["import React from 'react';"];
  imports.push(`import { ${rootComponent.name} } from './${rootComponent.name}';`);

  return `${imports.join('\n')}

export default function App() {
  return (
    <div className="app">
      <${rootComponent.name} />
    </div>
  );
}
`;
}

function generateTypesCode(components: Record<string, ComponentNode>): string {
  const types: string[] = [];

  Object.values(components).forEach((component) => {
    if (component.props.length > 0) {
      const propsContent = component.props
        .map((p) => {
          const optional = p.required ? '' : '?';
          const description = p.description ? `  /** ${p.description} */\n` : '';
          return `${description}  ${p.name}${optional}: ${getTypeScriptType(p.type)};`;
        })
        .join('\n');

      types.push(`export interface ${component.name}Props {\n${propsContent}\n}`);
    }
  });

  return types.join('\n\n') || '// No component props defined';
}

// Utility functions

function getTypeScriptType(type: string): string {
  const typeMap: Record<string, string> = {
    string: 'string',
    number: 'number',
    boolean: 'boolean',
    array: 'any[]',
    object: 'Record<string, any>',
    function: '(...args: any[]) => any',
    node: 'React.ReactNode',
  };
  return typeMap[type] || 'any';
}

function getDefaultValue(type: string): string {
  const defaultMap: Record<string, string> = {
    string: "''",
    number: '0',
    boolean: 'false',
    array: '[]',
    object: '{}',
  };
  return defaultMap[type] || 'null';
}

function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
