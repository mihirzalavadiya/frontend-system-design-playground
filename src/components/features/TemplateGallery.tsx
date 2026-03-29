import React, { useState } from 'react';
import { useStore } from '@/store/useStore';
import { Template } from '@/types';
import { templates } from '@/data/templates';
import { Modal, ModalFooter, Button, Card, Badge } from '@/components/ui';
import { cn } from '@/utils/cn';
import {
  ShoppingCart,
  Tv,
  MessageSquare,
  Briefcase,
  Box,
  Eye,
  Download,
} from 'lucide-react';

const categoryIcons: Record<Template['category'], React.ReactNode> = {
  'e-commerce': <ShoppingCart size={20} />,
  streaming: <Tv size={20} />,
  social: <MessageSquare size={20} />,
  productivity: <Briefcase size={20} />,
  other: <Box size={20} />,
};

const categoryColors: Record<Template['category'], string> = {
  'e-commerce': 'text-orange-500 bg-orange-50 dark:bg-orange-900/20',
  streaming: 'text-red-500 bg-red-50 dark:bg-red-900/20',
  social: 'text-blue-500 bg-blue-50 dark:bg-blue-900/20',
  productivity: 'text-green-500 bg-green-50 dark:bg-green-900/20',
  other: 'text-gray-500 bg-gray-50 dark:bg-gray-900/20',
};

interface TemplateGalleryProps {
  isOpen: boolean;
  onClose: () => void;
}

export function TemplateGallery({ isOpen, onClose }: TemplateGalleryProps) {
  const { setCurrentDesign, updateDesign } = useStore();
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [previewTemplate, setPreviewTemplate] = useState<Template | null>(null);

  const handleUseTemplate = (template: Template) => {
    const design = {
      ...template.design,
      id: crypto.randomUUID ? crypto.randomUUID() : `design-${Date.now()}`,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    setCurrentDesign(design);
    onClose();
    setSelectedTemplate(null);
  };

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        title="Template Gallery"
        size="xl"
      >
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400">
            Start with a pre-built template to quickly explore frontend system design patterns.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {templates.map((template) => (
              <Card
                key={template.id}
                padding="none"
                hover
                className="overflow-hidden group"
              >
                {/* Header with category */}
                <div
                  className={cn(
                    'p-4 flex items-center gap-3',
                    categoryColors[template.category]
                  )}
                >
                  {categoryIcons[template.category]}
                  <Badge variant="default" size="sm" className="capitalize">
                    {template.category}
                  </Badge>
                </div>

                {/* Content */}
                <div className="p-4">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                    {template.name}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                    {template.description}
                  </p>

                  {/* Stats */}
                  <div className="flex gap-3 text-xs text-gray-500 mb-4">
                    <span>
                      {Object.keys(template.design.components).length} components
                    </span>
                    <span>{template.design.globalState.length} global states</span>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPreviewTemplate(template)}
                      className="flex-1"
                    >
                      <Eye size={14} className="mr-1" />
                      Preview
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => handleUseTemplate(template)}
                      className="flex-1"
                    >
                      <Download size={14} className="mr-1" />
                      Use
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>

        <ModalFooter>
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
        </ModalFooter>
      </Modal>

      {/* Preview Modal */}
      <Modal
        isOpen={!!previewTemplate}
        onClose={() => setPreviewTemplate(null)}
        title={previewTemplate?.name || 'Template Preview'}
        size="lg"
      >
        {previewTemplate && (
          <div className="space-y-6">
            {/* Problem Statement */}
            {previewTemplate.design.problem && (
              <div>
                <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
                  Problem Statement
                </h4>
                <Card padding="sm" className="bg-gray-50 dark:bg-gray-700/50">
                  <h5 className="font-medium text-gray-900 dark:text-white mb-1">
                    {previewTemplate.design.problem.title}
                  </h5>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                    {previewTemplate.design.problem.description}
                  </p>
                  <div className="flex gap-4 text-xs">
                    <span className="text-blue-600 dark:text-blue-400">
                      Users: {previewTemplate.design.problem.scale.users}
                    </span>
                    <span className="text-green-600 dark:text-green-400">
                      Traffic: {previewTemplate.design.problem.scale.traffic}
                    </span>
                  </div>
                </Card>
              </div>
            )}

            {/* Requirements */}
            {previewTemplate.design.problem && (
              <div>
                <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
                  Requirements
                </h4>
                <ul className="space-y-1">
                  {previewTemplate.design.problem.requirements.map((req, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400"
                    >
                      <span className="text-blue-500 mt-1">•</span>
                      {req}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Component Overview */}
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
                Component Structure
              </h4>
              <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
                {Object.values(previewTemplate.design.components).map((comp) => (
                  <div
                    key={comp.id}
                    className="flex items-center gap-2 p-2 bg-gray-50 dark:bg-gray-700/50 rounded text-sm"
                  >
                    <Badge variant="primary" size="sm">
                      {comp.type}
                    </Badge>
                    <span className="text-gray-700 dark:text-gray-300 truncate">
                      {comp.name}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Global State Overview */}
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
                Global State
              </h4>
              <div className="flex flex-wrap gap-2">
                {previewTemplate.design.globalState.map((state) => (
                  <Badge key={state.id} variant="info">
                    {state.name}: {state.type}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        )}

        <ModalFooter>
          <Button variant="ghost" onClick={() => setPreviewTemplate(null)}>
            Back
          </Button>
          {previewTemplate && (
            <Button
              onClick={() => {
                handleUseTemplate(previewTemplate);
                setPreviewTemplate(null);
              }}
            >
              Use This Template
            </Button>
          )}
        </ModalFooter>
      </Modal>
    </>
  );
}
