import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { parseLocalized } from '@/contexts/LanguageContext';
import ProjectSpecifications from '@/components/ProjectSpecifications';
import { ProjectSpecification } from '@/contexts/ProjectsContext';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  formData: any;
  specifications?: ProjectSpecification[];
}

const AdminProjectPreview: React.FC<Props> = ({ isOpen, onClose, formData, specifications = [] }) => {
  if (!formData) return null;

  const techs = (formData.technologies || '').split(',').map((t: string) => t.trim()).filter(Boolean);
  const gallery = (formData.gallery || '').split('\n').map((s: string) => s.trim()).filter(Boolean);
  const titleText = parseLocalized(formData.title).en || parseLocalized(formData.title).ar || formData.title;
  const descriptionText = parseLocalized(formData.description).en || parseLocalized(formData.description).ar || formData.description;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Live Preview</DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
          <div className="md:col-span-2">
            <img src={formData.image || ''} alt={titleText || 'Preview image'} className="w-full h-56 object-cover rounded-md" />
            <h3 className="text-xl font-semibold mt-4">{titleText}</h3>
            <p className="text-sm text-muted-foreground mt-2">{descriptionText}</p>

            {formData.markdownContent && (
              <div className="mt-4 p-3 bg-secondary/10 rounded">
                <pre className="whitespace-pre-wrap text-sm font-mono">{formData.markdownContent}</pre>
              </div>
            )}

            <div className="mt-4">
              <ProjectSpecifications specifications={specifications} compact />
            </div>

            {gallery.length > 0 && (
              <div className="mt-4">
                <h4 className="font-medium mb-2">Gallery</h4>
                <div className="flex gap-2 flex-wrap">
                  {gallery.map((g: string, i: number) => (
                    <img key={i} src={g} alt={`gallery-${i}`} className="w-24 h-16 object-cover rounded" />
                  ))}
                </div>
              </div>
            )}
          </div>

          <aside className="p-4 bg-secondary/10 rounded-md">
            <div className="mb-4">
              <h5 className="text-sm font-medium">Category</h5>
              <p className="text-sm">{formData.category}{formData.subCategory ? ` / ${formData.subCategory}` : ''}</p>
            </div>

            <div className="mb-4">
              <h5 className="text-sm font-medium">Type</h5>
              <p className="text-sm">{formData.projectType}</p>
            </div>

            <div className="mb-4">
              <h5 className="text-sm font-medium mb-2">Technologies</h5>
              <div className="flex flex-wrap gap-2">
                {techs.map((t: string) => (
                  <Badge key={t}>{t}</Badge>
                ))}
              </div>
            </div>

            <div className="flex gap-2 mt-4">
              <Button onClick={onClose} variant="outline">Close</Button>
            </div>
          </aside>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AdminProjectPreview;
