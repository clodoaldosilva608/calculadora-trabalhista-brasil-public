import { useState } from 'react';
import { PetitionsList } from './PetitionsList';
import { PetitionEditor } from './PetitionEditor';

interface Template {
  id: string;
  name: string;
  description: string;
  content: string;
  category: string;
  variables: string[];
}

type ViewMode = 'list' | 'edit' | 'new';

export function PetitionsModule() {
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [editingPetitionId, setEditingPetitionId] = useState<string | undefined>();
  const [selectedTemplate, setSelectedTemplate] = useState<Template | undefined>();

  const handleEdit = (petitionId: string) => {
    setEditingPetitionId(petitionId);
    setSelectedTemplate(undefined);
    setViewMode('edit');
  };

  const handleNewFromTemplate = (template: Template) => {
    setSelectedTemplate(template);
    setEditingPetitionId(undefined);
    setViewMode('new');
  };

  const handleNewBlank = () => {
    setSelectedTemplate(undefined);
    setEditingPetitionId(undefined);
    setViewMode('new');
  };

  const handleBack = () => {
    setViewMode('list');
    setEditingPetitionId(undefined);
    setSelectedTemplate(undefined);
  };

  if (viewMode === 'edit' || viewMode === 'new') {
    return (
      <PetitionEditor
        petitionId={editingPetitionId}
        templateContent={selectedTemplate?.content}
        templateVariables={selectedTemplate?.variables}
        onBack={handleBack}
        onSaved={handleBack}
      />
    );
  }

  return (
    <PetitionsList
      onEdit={handleEdit}
      onNewFromTemplate={handleNewFromTemplate}
      onNewBlank={handleNewBlank}
    />
  );
}
