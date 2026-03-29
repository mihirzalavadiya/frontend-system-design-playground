import React, { useState, useEffect } from 'react';
import { nanoid } from 'nanoid';
import { useStore } from '@/store/useStore';
import { Problem } from '@/types';
import { Button, Card, CardHeader, CardTitle, Input, TextArea, Badge } from '@/components/ui';
import { Plus, X, Users, Activity, Database, FileText } from 'lucide-react';

export function ProblemCreator() {
  const { currentDesign, setProblem, updateProblem } = useStore();
  const problem = currentDesign?.problem;

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [requirements, setRequirements] = useState<string[]>([]);
  const [newRequirement, setNewRequirement] = useState('');
  const [users, setUsers] = useState('');
  const [traffic, setTraffic] = useState('');
  const [dataSize, setDataSize] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (problem) {
      setTitle(problem.title);
      setDescription(problem.description);
      setRequirements(problem.requirements);
      setUsers(problem.scale.users);
      setTraffic(problem.scale.traffic);
      setDataSize(problem.scale.dataSize || '');
    } else {
      resetForm();
    }
  }, [problem]);

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setRequirements([]);
    setNewRequirement('');
    setUsers('');
    setTraffic('');
    setDataSize('');
  };

  const handleAddRequirement = () => {
    if (newRequirement.trim()) {
      setRequirements([...requirements, newRequirement.trim()]);
      setNewRequirement('');
    }
  };

  const handleRemoveRequirement = (index: number) => {
    setRequirements(requirements.filter((_, i) => i !== index));
  };

  const handleSave = () => {
    const problemData: Problem = {
      id: problem?.id || nanoid(),
      title: title.trim(),
      description: description.trim(),
      requirements,
      scale: {
        users,
        traffic,
        dataSize: dataSize || undefined,
      },
      createdAt: problem?.createdAt || Date.now(),
      updatedAt: Date.now(),
    };

    if (problem) {
      updateProblem(problemData);
    } else {
      setProblem(problemData);
    }
    setIsEditing(false);
  };

  const handleClear = () => {
    setProblem(null);
    resetForm();
    setIsEditing(false);
  };

  if (!currentDesign) {
    return (
      <Card className="h-full flex items-center justify-center">
        <p className="text-gray-500 dark:text-gray-400">
          Create or load a design to define a problem
        </p>
      </Card>
    );
  }

  if (problem && !isEditing) {
    return (
      <Card padding="lg">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
              {problem.title}
            </h2>
            <p className="text-gray-600 dark:text-gray-300">{problem.description}</p>
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={() => setIsEditing(true)}>
              Edit
            </Button>
            <Button variant="ghost" size="sm" onClick={handleClear}>
              <X size={16} />
            </Button>
          </div>
        </div>

        {/* Scale Metrics */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3">
            <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 mb-1">
              <Users size={16} />
              <span className="text-xs font-medium uppercase">Users</span>
            </div>
            <p className="text-lg font-semibold text-gray-900 dark:text-white">
              {problem.scale.users}
            </p>
          </div>
          <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-3">
            <div className="flex items-center gap-2 text-green-600 dark:text-green-400 mb-1">
              <Activity size={16} />
              <span className="text-xs font-medium uppercase">Traffic</span>
            </div>
            <p className="text-lg font-semibold text-gray-900 dark:text-white">
              {problem.scale.traffic}
            </p>
          </div>
          {problem.scale.dataSize && (
            <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-3">
              <div className="flex items-center gap-2 text-purple-600 dark:text-purple-400 mb-1">
                <Database size={16} />
                <span className="text-xs font-medium uppercase">Data Size</span>
              </div>
              <p className="text-lg font-semibold text-gray-900 dark:text-white">
                {problem.scale.dataSize}
              </p>
            </div>
          )}
        </div>

        {/* Requirements */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <FileText size={16} className="text-gray-500" />
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase">
              Requirements
            </h3>
          </div>
          <div className="space-y-2">
            {problem.requirements.map((req, index) => (
              <div
                key={index}
                className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
              >
                <Badge variant="primary" size="sm">
                  {index + 1}
                </Badge>
                <span className="text-gray-700 dark:text-gray-300">{req}</span>
              </div>
            ))}
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card padding="lg">
      <CardHeader>
        <CardTitle>
          {problem ? 'Edit Problem Statement' : 'Create Problem Statement'}
        </CardTitle>
      </CardHeader>

      <div className="space-y-6">
        <Input
          label="Problem Title"
          placeholder="e.g., Design Swiggy Restaurant Listing"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <TextArea
          label="Description"
          placeholder="Describe the system design problem..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
        />

        {/* Scale */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
            Scale & Metrics
          </label>
          <div className="grid grid-cols-3 gap-4">
            <Input
              placeholder="e.g., 10M DAU"
              value={users}
              onChange={(e) => setUsers(e.target.value)}
              helperText="Daily Active Users"
            />
            <Input
              placeholder="e.g., 100K RPS"
              value={traffic}
              onChange={(e) => setTraffic(e.target.value)}
              helperText="Requests per second"
            />
            <Input
              placeholder="e.g., 500TB"
              value={dataSize}
              onChange={(e) => setDataSize(e.target.value)}
              helperText="Data size (optional)"
            />
          </div>
        </div>

        {/* Requirements */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
            Requirements
          </label>
          <div className="flex gap-2 mb-3">
            <Input
              placeholder="Add a requirement..."
              value={newRequirement}
              onChange={(e) => setNewRequirement(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddRequirement();
                }
              }}
            />
            <Button onClick={handleAddRequirement} disabled={!newRequirement.trim()}>
              <Plus size={16} />
            </Button>
          </div>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {requirements.map((req, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
              >
                <div className="flex items-center gap-2">
                  <Badge variant="primary" size="sm">
                    {index + 1}
                  </Badge>
                  <span className="text-sm text-gray-700 dark:text-gray-300">{req}</span>
                </div>
                <button
                  onClick={() => handleRemoveRequirement(index)}
                  className="p-1 text-gray-400 hover:text-red-500 transition-colors"
                >
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
          {problem && (
            <Button variant="ghost" onClick={() => setIsEditing(false)}>
              Cancel
            </Button>
          )}
          <Button
            onClick={handleSave}
            disabled={!title.trim() || !description.trim() || requirements.length === 0}
          >
            {problem ? 'Save Changes' : 'Create Problem'}
          </Button>
        </div>
      </div>
    </Card>
  );
}
