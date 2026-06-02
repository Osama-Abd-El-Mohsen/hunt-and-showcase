import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Edit, Trash2, LogOut, Save, X, Settings, User, FolderOpen, Mail, FileText, GripVertical, ArrowUp, ArrowDown, Award, Zap, Copy } from 'lucide-react';
import { useSecretAccess } from '@/contexts/SecretAccessContext';
import { useProjects, Project, ProjectEmbed, ProjectSectionType, ProjectType, ProjectStep } from '@/contexts/ProjectsContext';
import { useSiteSettings, Skill, Certification, ExperienceItem } from '@/contexts/SiteSettingsContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { toast } from 'sonner';
import AdminProjectPreview from '@/components/AdminProjectPreview';
import ProjectSpecifications from '@/components/ProjectSpecifications';
import { TranslationInput } from '@/components/TranslationInput';
import { parseLocalized, serializeLocalized } from '@/contexts/LanguageContext';
import { ProjectSpecification } from '@/contexts/ProjectsContext';

const localized = (en: string, ar: string) => JSON.stringify({ en, ar });

const defaultWidgetTitles = {
  'projects-carousel': localized('Featured Projects', 'المشاريع المميزة'),
  'skills-preview': localized('Skills & Expertise', 'المهارات والخبرة'),
  'skills-technologies': localized('Skills & Technologies', 'المهارات والتقنيات'),
  'about-section': localized('About Me', 'عني'),
  'contact-section': localized('Get In Touch', 'تواصل معي'),
  'hero-get-in-touch': localized('Get In Touch', 'تواصل معي'),
  'featured-projects': localized('Featured Projects', 'المشاريع المميزة'),
  'get-in-touch': localized('Get In Touch', 'تواصل معي'),
  'contact-information': localized('Contact Information', 'معلومات التواصل'),
  'about-me': localized('About Me', 'عني'),
  'skills-expertise': localized('Skills & Expertise', 'المهارات والخبرة'),
  'view-all-projects': localized('View All Projects', 'عرض جميع المشاريع'),
  'my-work': localized('My Work', 'أعمالي'),
  'featured': localized('Featured', 'المميزة'),
  'projects': localized('Projects', 'المشاريع'),
  'ml-projects': localized('ML Projects', 'مشاريع تعلم الآلة'),
  'data-analysis': localized('Data Analysis', 'تحليل البيانات'),
  'mep-projects': localized('MEP Projects', 'مشاريع MEP'),
  'all-types': localized('All Types', 'كل الأنواع'),
  'all-categories': localized('All Categories', 'كل الفئات'),
  'no-projects-found': localized('No projects found in this category.', 'لا توجد مشاريع في هذه الفئة.'),
  'follow-me': localized('Follow Me', 'تابعني'),
  'experience-education': localized('Experience & Education', 'الخبرة والتعليم'),
  'my-values': localized('My Values', 'قيمي'),
  'years-experience': localized('Years Experience', 'سنوات خبرة'),
  'years-of-experience': localized('Years of Experience', 'سنوات الخبرة'),
  'project-details': localized('Project Details', 'تفاصيل المشروع'),
  'dashboard-reports': localized('Dashboard & Reports', 'لوحات المعلومات والتقارير'),
  'project-steps': localized('Project Steps', 'خطوات المشروع'),
  'try-the-model': localized('Try the Model', 'جرّب النموذج'),
  'live-model-demo': localized('Live Model Demo', 'عرض حي للنموذج'),
  'view-full-project': localized('View Full Project', 'عرض المشروع الكامل'),
  'code': localized('Code', 'الكود'),
  'view-report': localized('View Report', 'عرض التقرير'),
};

const skillCategoryOptions = [
  'MEP Skills',
  'Programming Skills',
];

const skillSubCategoryOptions: Record<string, string[]> = {
  'MEP Skills': ['AutoCAD'],
  'Programming Skills': ['Visualizations', 'Data Analysis', 'Machine Learning'],
};

const getDefaultSkillSubCategory = (category: string) => skillSubCategoryOptions[category]?.[0] || '';

const getProjectDisplayText = (value: string) => {
  const parsed = parseLocalized(value);
  return parsed.en || parsed.ar || value;
};

interface ProjectFormData {
  title: string;
  description: string;
  image: string;
  technologies: string;
  category: string;
  subCategory: string;
  projectType: ProjectType;
  modelDemoUrl: string;
  embedLink: string;
  link: string;
  github: string;
  markdownContent: string;
  embeds: string;
  gallery: string;
  beforeAfterBefore: string;
  beforeAfterAfter: string;
  sectionOrder: ProjectSectionType[];
  steps: string;
}

const defaultSectionOrder: ProjectSectionType[] = ['hero', 'markdown', 'embeds', 'gallery'];

interface SpecificationEditorRow extends ProjectSpecification {
  id: string;
}

const createSpecificationId = () => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }

  return `spec-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
};

const createEmptySpecification = (): SpecificationEditorRow => ({
  id: createSpecificationId(),
  label: '',
  value: '',
  unit: '',
  icon: '',
});

const normalizeSpecificationRows = (specifications: ProjectSpecification[]) =>
  specifications
    .map(specification => ({
      label: specification.label.trim(),
      value: specification.value.trim(),
      unit: specification.unit?.trim() || '',
      icon: specification.icon?.trim() || '',
    }))
    .filter(specification => specification.label && specification.value);

const emptyForm: ProjectFormData = {
  title: '',
  description: '',
  image: '',
  technologies: '',
  category: '',
  subCategory: '',
  projectType: 'ML',
  modelDemoUrl: '',
  embedLink: '',
  link: '',
  github: '',
  markdownContent: '',
  embeds: '',
  gallery: '',
  beforeAfterBefore: '',
  beforeAfterAfter: '',
  sectionOrder: [...defaultSectionOrder],
  steps: '',
};

interface AdminProjectFormProps {
  formData: ProjectFormData;
  handleChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  handleSubmit: (e: React.FormEvent) => void;
  closeEditor: () => void;
  setIsPreviewOpen: (v: boolean) => void;
  editingId: string | null;
  setFormData: React.Dispatch<React.SetStateAction<ProjectFormData>>;
  settings: any;
  stepsList: ProjectStep[];
  setStepsList: React.Dispatch<React.SetStateAction<ProjectStep[]>>;
  specificationsList: SpecificationEditorRow[];
  setSpecificationsList: React.Dispatch<React.SetStateAction<SpecificationEditorRow[]>>;
}

export const AdminProjectForm: React.FC<AdminProjectFormProps> = ({ formData, handleChange, handleSubmit, closeEditor, setIsPreviewOpen, editingId, setFormData, settings, stepsList, setStepsList, specificationsList, setSpecificationsList }) => {
  const allowed = settings.projectTypeTemplates?.[formData.projectType] || ['title', 'description', 'image', 'technologies', 'category', 'subCategory', 'sectionOrder'];
  const [draggedSpecificationId, setDraggedSpecificationId] = useState<string | null>(null);

  return (
    <form onSubmit={handleSubmit} className="space-y-4 mt-4">
      {/* Project Type Selector */}
      <div>
        <label className="block text-sm font-medium mb-2">Project Type *</label>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setFormData(prev => ({ 
              ...prev, 
              projectType: 'ML',
              category: 'ML',
              subCategory: settings.projectSubCategories['ML']?.[0] || '',
            }))}
            className={`flex-1 px-4 py-3 rounded-lg border text-sm font-medium transition-all ${
              formData.projectType === 'ML'
                ? 'border-primary bg-primary/10 text-primary'
                : 'border-border bg-secondary/30 text-muted-foreground hover:bg-secondary/50'
            }`}
          >
            🤖 ML Project
          </button>
          <button
            type="button"
            onClick={() => setFormData(prev => ({ 
              ...prev, 
              projectType: 'Data Analysis',
              category: 'Data Analysis',
              subCategory: '',
            }))}
            className={`flex-1 px-4 py-3 rounded-lg border text-sm font-medium transition-all ${
              formData.projectType === 'Data Analysis'
                ? 'border-primary bg-primary/10 text-primary'
                : 'border-border bg-secondary/30 text-muted-foreground hover:bg-secondary/50'
            }`}
          >
            📊 Data Analysis
          </button>
          <button
            type="button"
            onClick={() => setFormData(prev => ({
              ...prev,
              projectType: 'MEP',
              category: 'MEP',
              subCategory: '',
              sectionOrder: ['hero', 'steps', 'markdown', 'embeds', 'gallery'],
            }))}
            className={`flex-1 px-4 py-3 rounded-lg border text-sm font-medium transition-all ${
              formData.projectType === 'MEP'
                ? 'border-primary bg-primary/10 text-primary'
                : 'border-border bg-secondary/30 text-muted-foreground hover:bg-secondary/50'
            }`}
          >
            🧭 MEP
          </button>
        </div>
      </div>

      {/* The rest of the form (title, selects, description, etc.) */}
      <div className="grid sm:grid-cols-2 gap-4">
        {allowed.includes('title') && (
          <div>
            <TranslationInput
              value={formData.title}
              onChange={(value) => setFormData(prev => ({ ...prev, title: value }))}
              label="Project Title"
              required={false}
              mode="toggle"
            />
          </div>
        )}

        {(allowed.includes('category') || allowed.includes('subCategory')) && (
          <div>
            <label className="block text-sm font-medium mb-2">{formData.projectType === 'ML' ? 'Sub-Category' : 'Category'}</label>
            <select
              name={formData.projectType === 'ML' ? 'subCategory' : 'category'}
              value={formData.projectType === 'ML' ? formData.subCategory : formData.category}
              onChange={(e) => {
                if (formData.projectType === 'ML') {
                  setFormData(prev => ({ ...prev, subCategory: e.target.value }));
                } else {
                  setFormData(prev => ({ ...prev, category: e.target.value }));
                }
              }}
              className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
            >
              <option value="">-- Select {formData.projectType === 'ML' ? 'Sub-Category' : 'Category'} --</option>
              {formData.projectType === 'ML' ? (
                settings.projectSubCategories['ML']?.map((sub: string) => (
                  <option key={sub} value={sub}>{sub}</option>
                ))
              ) : (
                settings.projectSubCategories[formData.projectType === 'MEP' ? 'MEP' : 'Data Analysis']?.map((sub: string) => (
                  <option key={sub} value={sub}>{sub}</option>
                ))
              )}
            </select>
          </div>
        )}
      </div>

      {allowed.includes('description') && (
        <div>
          <TranslationInput
            value={formData.description}
            onChange={(value) => setFormData(prev => ({ ...prev, description: value }))}
            label="Project Description"
            type="textarea"
            required
            mode="toggle"
          />
        </div>
      )}

      {allowed.includes('image') && (
        <div>
          <label className="block text-sm font-medium mb-2">Image URL</label>
          <Input
            name="image"
            value={formData.image}
            onChange={handleChange}
            placeholder="https://example.com/image.jpg"
          />
        </div>
      )}

      {allowed.includes('technologies') && (
        <div>
          <label className="block text-sm font-medium mb-2">Technologies (comma-separated)</label>
          <Input
            name="technologies"
            value={formData.technologies}
            onChange={handleChange}
            placeholder="Python, SQL, Tableau"
          />
        </div>
      )}

      <div className="grid sm:grid-cols-2 gap-4">
        {allowed.includes('link') && (
          <div>
            <label className="block text-sm font-medium mb-2">Live/Report Link (optional)</label>
            <Input
              name="link"
              value={formData.link}
              onChange={handleChange}
              placeholder="https://example.com"
            />
          </div>
        )}
        {allowed.includes('github') && (
          <div>
            <label className="block text-sm font-medium mb-2">GitHub (optional)</label>
            <Input
              name="github"
              value={formData.github}
              onChange={handleChange}
              placeholder="https://github.com/..."
            />
          </div>
        )}
      </div>

      {formData.projectType === 'ML' && allowed.includes('embedLink') && (
        <>
          <div>
            <label className="block text-sm font-medium mb-2">Embed Link (Streamlit, Gradio, etc.)</label>
            <Input
              name="embedLink"
              value={formData.embedLink}
              onChange={handleChange}
              placeholder="https://your-app.streamlit.app/"
            />
            <p className="text-xs text-muted-foreground mt-2">✅ Paste your Streamlit, Gradio, or HuggingFace Spaces URL to embed the live model demo</p>
          </div>

          {allowed.includes('modelDemoUrl') && (
            <div>
              <label className="block text-sm font-medium mb-2">Model Demo URL (legacy, use Embed Link above)</label>
              <Input
                name="modelDemoUrl"
                value={formData.modelDemoUrl}
                onChange={handleChange}
                placeholder="https://huggingface.co/spaces/..."
              />
              <p className="text-xs text-muted-foreground mt-1">(Deprecated - use Embed Link instead)</p>
            </div>
          )}
        </>
      )}

      {allowed.includes('markdownContent') && (
        <div>
          <label className="block text-sm font-medium mb-2">Markdown Content (optional)</label>
          <Textarea
            name="markdownContent"
            value={formData.markdownContent}
            onChange={handleChange}
            placeholder="## Overview\nWrite your project details in markdown format..."
            rows={6}
            className="font-mono text-sm"
          />
        </div>
      )}

      {allowed.includes('embeds') && (
        <div>
          <label className="block text-sm font-medium mb-2">Embeds (optional). Supports Power BI <span className="font-mono">&lt;iframe&gt;</span> and Tableau embeds. Separate multiple embeds with <span className="font-mono">---</span> on a new line.</label>
          <Textarea
            name="embeds"
            value={formData.embeds}
            onChange={handleChange}
            placeholder={`Power BI example:\n[x] <iframe title="Sales Analysis" src="https://app.powerbi.com/view?r=..." width="600" height="373.5" frameborder="0" allowFullScreen="true"></iframe>\n---\nTableau example:\n[x] <div class='tableauPlaceholder'>...</div><script>...</script>\n---\nOr simple format:\n[x] Dashboard Name|https://example.com/embed\n[ ] Disabled Dashboard|https://example.com/embed`}
            rows={8}
            className="font-mono text-sm"
          />
          <p className="text-xs text-muted-foreground mt-1">Use [x] to enable or [ ] to disable embeds. Paste full iframe/Tableau code. Separate multiple embeds with --- on its own line.</p>
        </div>
      )}

      {allowed.includes('gallery') && (
        <div>
          <label className="block text-sm font-medium mb-2">Gallery Images (one URL per line, optional)</label>
          <Textarea
            name="gallery"
            value={formData.gallery}
            onChange={handleChange}
            placeholder="https://example.com/screenshot1.jpg\nhttps://example.com/screenshot2.jpg"
            rows={3}
            className="font-mono text-sm"
          />
        </div>
      )}

      {allowed.includes('steps') && (
        <div>
          <label className="block text-sm font-medium mb-2">Project Steps</label>
          <p className="text-xs text-muted-foreground mb-3">Add, reorder, and edit each step's title, description, and image.</p>
          <div className="space-y-3">
            {stepsList.map((step, idx) => (
              <div key={idx} className="p-3 border border-border rounded-lg bg-secondary/30">
                <div className="flex items-start gap-3">
                  <div className="flex flex-col items-center gap-2">
                    <div className="h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold">{idx + 1}</div>
                    <div className="flex flex-col gap-1">
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          if (idx === 0) return;
                          const next = [...stepsList];
                          [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                          setStepsList(next);
                        }}
                      >
                        <ArrowUp className="h-4 w-4" />
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          if (idx === stepsList.length - 1) return;
                          const next = [...stepsList];
                          [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
                          setStepsList(next);
                        }}
                      >
                        <ArrowDown className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="mb-2">
                      <TranslationInput
                        value={step.title || ''}
                        onChange={(value) => {
                          const next = [...stepsList];
                          next[idx] = { ...next[idx], title: value };
                          setStepsList(next);
                        }}
                        label="Step Title"
                        mode="toggle"
                      />
                    </div>
                    <div className="mb-2">
                      <TranslationInput
                        value={step.description || ''}
                        onChange={(value) => {
                          const next = [...stepsList];
                          next[idx] = { ...next[idx], description: value };
                          setStepsList(next);
                        }}
                        label="Step Description"
                        type="textarea"
                        mode="toggle"
                      />
                    </div>
                    <Input
                      value={step.image || ''}
                      onChange={(e) => {
                        const next = [...stepsList];
                        next[idx] = { ...next[idx], image: e.target.value };
                        setStepsList(next);
                      }}
                      placeholder="Image URL (optional)"
                      className="mb-2"
                    />
                    <div className="flex justify-end">
                      <Button type="button" variant="ghost" size="sm" onClick={() => setStepsList(stepsList.filter((_, i) => i !== idx))}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="pt-3">
            <Button type="button" onClick={() => setStepsList([...stepsList, { title: '', description: '', image: '' }])}>
              <Plus className="mr-2 h-4 w-4" />
              Add Step
            </Button>
          </div>
        </div>
      )}

      <div>
        <div className="flex items-start justify-between gap-4 mb-2">
          <div>
            <label className="block text-sm font-medium">Project Specifications</label>
            <p className="text-xs text-muted-foreground mt-1">Add engineering data rows, reorder them by dragging, and leave unused rows blank to hide them.</p>
          </div>
          <Button type="button" onClick={() => setSpecificationsList(prev => [...prev, createEmptySpecification()])}>
            <Plus className="mr-2 h-4 w-4" />
            Add Specification
          </Button>
        </div>

        <div className="space-y-3">
          {specificationsList.map((specification, idx) => (
            <div
              key={specification.id}
              draggable
              onDragStart={() => setDraggedSpecificationId(specification.id)}
              onDragOver={(event) => event.preventDefault()}
              onDrop={() => {
                if (!draggedSpecificationId || draggedSpecificationId === specification.id) return;
                setSpecificationsList(prev => {
                  const next = [...prev];
                  const fromIndex = next.findIndex(item => item.id === draggedSpecificationId);
                  const toIndex = next.findIndex(item => item.id === specification.id);
                  if (fromIndex < 0 || toIndex < 0 || fromIndex === toIndex) return prev;
                  const [moved] = next.splice(fromIndex, 1);
                  const insertIndex = fromIndex < toIndex ? toIndex - 1 : toIndex;
                  next.splice(insertIndex, 0, moved);
                  return next;
                });
                setDraggedSpecificationId(null);
              }}
              onDragEnd={() => setDraggedSpecificationId(null)}
              className="rounded-xl border border-border bg-secondary/20 p-4 shadow-sm transition-all hover:border-primary/30 hover:bg-secondary/30 cursor-grab active:cursor-grabbing"
            >
              <div className="flex items-start gap-3">
                <div className="flex flex-col items-center gap-2 pt-1 text-muted-foreground">
                  <GripVertical className="h-5 w-5" />
                  <span className="text-[10px] font-semibold uppercase tracking-[0.2em]">{idx + 1}</span>
                </div>

                <div className="flex-1 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                  <Input
                    value={specification.label}
                    onChange={(e) => {
                      const next = [...specificationsList];
                      next[idx] = { ...next[idx], label: e.target.value };
                      setSpecificationsList(next);
                    }}
                    placeholder="Label, e.g. Cooling Load"
                  />
                  <Input
                    value={specification.value}
                    onChange={(e) => {
                      const next = [...specificationsList];
                      next[idx] = { ...next[idx], value: e.target.value };
                      setSpecificationsList(next);
                    }}
                    placeholder="Value, e.g. 14"
                  />
                  <Input
                    value={specification.unit || ''}
                    onChange={(e) => {
                      const next = [...specificationsList];
                      next[idx] = { ...next[idx], unit: e.target.value };
                      setSpecificationsList(next);
                    }}
                    placeholder="Optional unit, e.g. TR"
                  />
                  <Input
                    value={specification.icon || ''}
                    onChange={(e) => {
                      const next = [...specificationsList];
                      next[idx] = { ...next[idx], icon: e.target.value };
                      setSpecificationsList(next);
                    }}
                    placeholder="Optional icon, e.g. ⚙️"
                  />
                </div>

                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="text-destructive hover:text-destructive"
                  onClick={() => setSpecificationsList(specificationsList.filter((_, i) => i !== idx))}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 rounded-2xl border border-border/70 bg-background/60 p-4">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <h4 className="font-semibold">Live Preview</h4>
              <p className="text-xs text-muted-foreground">This updates as you edit the rows above.</p>
            </div>
          </div>
          <ProjectSpecifications specifications={specificationsList} compact />
        </div>
      </div>

      {allowed.includes('sectionOrder') && (
        <div>
          <label className="block text-sm font-medium mb-2">Section Order</label>
          <p className="text-xs text-muted-foreground mb-3">Drag or use arrows to reorder how sections appear on the project page</p>
          <div className="space-y-2">
            {formData.sectionOrder.map((section, index) => (
              <div key={section} className="flex items-center gap-2 p-3 rounded-lg bg-secondary/50 border border-border">
                <GripVertical className="h-4 w-4 text-muted-foreground" />
                <span className="flex-1 capitalize font-medium">{section}</span>
                <div className="flex gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    disabled={index === 0}
                    onClick={() => {
                      const newOrder = [...formData.sectionOrder];
                      [newOrder[index - 1], newOrder[index]] = [newOrder[index], newOrder[index - 1]];
                      setFormData(prev => ({ ...prev, sectionOrder: newOrder }));
                    }}
                  >
                    <ArrowUp className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    disabled={index === formData.sectionOrder.length - 1}
                    onClick={() => {
                      const newOrder = [...formData.sectionOrder];
                      [newOrder[index], newOrder[index + 1]] = [newOrder[index + 1], newOrder[index]];
                      setFormData(prev => ({ ...prev, sectionOrder: newOrder }));
                    }}
                  >
                    <ArrowDown className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Minimal actions: preview, cancel, submit */}
      <div className="flex gap-3 pt-4">
        <Button type="button" variant="outline" onClick={() => setIsPreviewOpen(true)} className="flex-1">
          Preview
        </Button>
        <Button type="button" variant="outline" onClick={closeEditor} className="flex-1">
          <X className="mr-2 h-4 w-4" />
          Cancel
        </Button>
        <Button type="submit" className="flex-1">
          <Save className="mr-2 h-4 w-4" />
          {editingId ? 'Update' : 'Create'}
        </Button>
      </div>
    </form>
  );
};

const Admin: React.FC = () => {
  const { state, resetSequence } = useSecretAccess();
  const { projects, addProject, updateProject, deleteProject } = useProjects();
  const { settings, updateSettings, updateContactInfo, updateAboutContent, updateHomeContent, updateSkills, updateCertifications } = useSiteSettings();
  const navigate = useNavigate();
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [showEditor, setShowEditor] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [inlineEditId, setInlineEditId] = useState<string | null>(null);
  const [inlineEditData, setInlineEditData] = useState<{ title?: string; image?: string; category?: string; subCategory?: string }>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<ProjectFormData>(emptyForm);
  const [stepsList, setStepsList] = useState<ProjectStep[]>([]);
  const [specificationsList, setSpecificationsList] = useState<SpecificationEditorRow[]>([]);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // Settings form states
  const [ownerName, setOwnerName] = useState(settings.ownerName);
  const [logoUrl, setLogoUrl] = useState(settings.logoUrl);
  const [resumeUrl, setResumeUrl] = useState(settings.resumeUrl);
  const [adminPassword, setAdminPassword] = useState(settings.adminPassword);
  const [categories, setCategories] = useState(settings.projectCategories.join(', '));
  const [subCategories, setSubCategories] = useState<Record<string, string>>(
    Object.entries(settings.projectSubCategories).reduce((acc, [cat, subs]) => {
      acc[cat] = subs.join(', ');
      return acc;
    }, {} as Record<string, string>)
  );
  const [projectTypeTemplates, setProjectTypeTemplates] = useState<Record<string, string[]>>(
    Object.entries(settings.projectTypeTemplates || {}).reduce((acc, [cat, fields]) => {
      acc[cat] = Array.isArray(fields) ? fields : (fields as any || []);
      return acc;
    }, {} as Record<string, string[]>)
  );
  const [footerTagline, setFooterTagline] = useState(settings.footerTagline);
  
  // Contact form states
  const [contactEmail, setContactEmail] = useState(settings.contactInfo.email);
  const [contactPhone, setContactPhone] = useState(settings.contactInfo.phone);
  const [contactLocation, setContactLocation] = useState(settings.contactInfo.location);
  const [contactLinkedin, setContactLinkedin] = useState(settings.contactInfo.linkedin);
  const [contactGithub, setContactGithub] = useState(settings.contactInfo.github);
  const [contactTwitter, setContactTwitter] = useState(settings.contactInfo.twitter);

  // About form states
  const [aboutTagline, setAboutTagline] = useState(settings.aboutContent.tagline);
  const [aboutTitle, setAboutTitle] = useState(settings.aboutContent.title);
  const [aboutDescription, setAboutDescription] = useState(settings.aboutContent.description);
  const [aboutLongDescription, setAboutLongDescription] = useState(settings.aboutContent.longDescription);
  const [aboutExperience, setAboutExperience] = useState(settings.aboutContent.experience);
  const [aboutImageUrl, setAboutImageUrl] = useState(settings.aboutContent.imageUrl);
  const [experienceItems, setExperienceItems] = useState<ExperienceItem[]>(settings.aboutContent.experienceItems);

  // Home form states
  const [homeTagline, setHomeTagline] = useState(settings.homeContent.tagline);
  const [homeDescription, setHomeDescription] = useState(settings.homeContent.description);

  // Home layout states
  const [homeWidgetOrder, setHomeWidgetOrder] = useState<string[]>(
    settings.homeWidgetOrder || ['projects-carousel', 'skills-preview', 'about-section', 'contact-section']
  );

  // Skills form states
  const [skills, setSkills] = useState<Skill[]>(settings.skills);
  const [widgetTitles, setWidgetTitles] = useState(settings.widgetTitles || defaultWidgetTitles);

  // Certifications form states
  const [certifications, setCertifications] = useState<Certification[]>(settings.certifications);

  const handleResumePdfUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      toast.error('Please choose a PDF file');
      event.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result === 'string') {
        setResumeUrl(result);
        toast.success('Resume uploaded');
      } else {
        toast.error('Failed to read the selected PDF');
      }
    };
    reader.onerror = () => {
      toast.error('Failed to read the selected PDF');
    };
    reader.readAsDataURL(file);
  };

  // Sync state when settings change
  useEffect(() => {
    setOwnerName(settings.ownerName);
    setLogoUrl(settings.logoUrl);
    setResumeUrl(settings.resumeUrl);
    setAdminPassword(settings.adminPassword);
    setCategories(settings.projectCategories.join(', '));
    setSubCategories(
      Object.entries(settings.projectSubCategories).reduce((acc, [cat, subs]) => {
        acc[cat] = subs.join(', ');
        return acc;
      }, {} as Record<string, string>)
    );
    setProjectTypeTemplates(
      Object.entries(settings.projectTypeTemplates || {}).reduce((acc, [cat, fields]) => {
        acc[cat] = Array.isArray(fields) ? fields : (fields as any || []);
        return acc;
      }, {} as Record<string, string[]>)
    );
    setFooterTagline(settings.footerTagline);
    setContactEmail(settings.contactInfo.email);
    setContactPhone(settings.contactInfo.phone);
    setContactLocation(settings.contactInfo.location);
    setContactLinkedin(settings.contactInfo.linkedin);
    setContactGithub(settings.contactInfo.github);
    setContactTwitter(settings.contactInfo.twitter);
    setAboutTagline(settings.aboutContent.tagline);
    setAboutTitle(settings.aboutContent.title);
    setAboutDescription(settings.aboutContent.description);
    setAboutLongDescription(settings.aboutContent.longDescription);
    setAboutExperience(settings.aboutContent.experience);
    setAboutImageUrl(settings.aboutContent.imageUrl);
    setExperienceItems(settings.aboutContent.experienceItems);
    setHomeTagline(settings.homeContent.tagline);
    setHomeDescription(settings.homeContent.description);
    setHomeWidgetOrder(settings.homeWidgetOrder || ['projects-carousel', 'skills-preview', 'about-section', 'contact-section']);
    setWidgetTitles(settings.widgetTitles || defaultWidgetTitles);
    setSkills(settings.skills);
    setCertifications(settings.certifications);
  }, [settings]);
  // Redirect if not unlocked
  useEffect(() => {
    if (!state.isUnlocked) {
      navigate('/');
    }
  }, [state.isUnlocked, navigate]);

  if (!state.isUnlocked) return null;

  const handleLogout = () => {
    resetSequence();
    navigate('/');
    toast.success('Logged out successfully');
  };

  const handleOpenForm = (project?: Project) => {
    if (project) {
      setEditingId(project.id);
      // Convert embeds back to text format for editing
      const embedsText = project.embeds?.map(e => {
        const enabledMark = e.enabled !== false ? '[x]' : '[ ]';
        if (e.rawHtml) return `${enabledMark} ${e.rawHtml}`;
        if (e.url) return `${enabledMark} ${e.title || ''}|${e.url}`;
        return '';
      }).filter(Boolean).join('\n---\n') || '';
      
      setFormData({
        title: project.title,
        description: project.description,
        image: project.image,
        technologies: project.technologies.join(', '),
        category: project.category,
        subCategory: project.subCategory || '',
        projectType: project.projectType || 'ML',
        modelDemoUrl: project.modelDemoUrl || '',
        embedLink: project.modelDemoUrl || '',
        link: project.link || '',
        github: project.github || '',
        markdownContent: project.markdownContent || '',
        embeds: embedsText,
        gallery: project.gallery?.join('\n') || '',
        beforeAfterBefore: project.beforeAfter?.before || '',
        beforeAfterAfter: project.beforeAfter?.after || '',
        steps: project.steps?.map(s => `${(s.title || s.description || '')}|${s.image}`).join('\n') || '',
        sectionOrder: project.sectionOrder || [...defaultSectionOrder],
      });
      setStepsList(project.steps || []);
      setSpecificationsList((project.specifications || []).map(specification => ({
        ...specification,
        id: createSpecificationId(),
      })));
    } else {
      setEditingId(null);
      // Initialize new project form with proper defaults based on project type
      const defaultFormData = {
        ...emptyForm,
        category: 'ML', // Default category for ML projects
        subCategory: settings.projectSubCategories['ML']?.[0] || '',
        sectionOrder: [...defaultSectionOrder],
      };
      setFormData(defaultFormData);
      setStepsList([]);
      setSpecificationsList([]);
    }
    setIsFormOpen(false);
    setShowEditor(true);
  };

  const availableTemplateFields = [
    'title', 'description', 'image', 'technologies', 'category', 'subCategory',
    'embedLink', 'modelDemoUrl', 'link', 'github', 'markdownContent', 'embeds', 'gallery', 'steps', 'sectionOrder'
    ,'specifications'
  ];

  const closeEditor = () => {
    setShowEditor(false);
    setEditingId(null);
    setFormData(emptyForm);
    setStepsList([]);
    setSpecificationsList([]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const allowed = settings.projectTypeTemplates?.[formData.projectType] || ['title', 'description', 'image', 'technologies', 'category', 'subCategory', 'sectionOrder'];

    // Validate required fields based on template
    if (allowed.includes('title') && !formData.title) {
      toast.error('Please provide a title');
      return;
    }
    if (allowed.includes('description') && !formData.description) {
      toast.error('Please provide a description');
      return;
    }
    if (allowed.includes('image') && !formData.image) {
      toast.error('Please provide an image URL');
      return;
    }
    if (allowed.includes('technologies') && !formData.technologies) {
      toast.error('Please list technologies');
      return;
    }

    if (formData.projectType === 'ML' && allowed.includes('subCategory') && !formData.subCategory) {
      toast.error('Please select a sub-category for ML projects');
      return;
    }

    if (formData.projectType === 'MEP' && allowed.includes('subCategory') && !formData.subCategory) {
      toast.error('Please select a sub-category for MEP projects');
      return;
    }

    if (formData.projectType === 'Data Analysis' && allowed.includes('category') && !formData.category) {
      toast.error('Please select a category for Data Analysis projects');
      return;
    }
    
    const embeds: ProjectEmbed[] = formData.embeds
      .split('\n---\n')
      .map(block => block.trim())
      .filter(Boolean)
      .map(block => {
        // Check for enabled/disabled marker at the beginning
        const enabledMatch = block.match(/^\s*\[([x\s])\]\s*/i);
        const isEnabled = enabledMatch ? enabledMatch[1].toLowerCase() === 'x' : true; // Default to enabled
        const cleanBlock = enabledMatch ? block.replace(/^\s*\[([x\s])\]\s*/, '').trim() : block.trim();
        
        // Check if it's a Tableau embed (contains tableauPlaceholder or tableauViz)
        if (cleanBlock.toLowerCase().includes('tableauplacholder') || 
            cleanBlock.toLowerCase().includes('tableauviz') ||
            (cleanBlock.includes('<div') && cleanBlock.includes('<script'))) {
          // Tableau or complex HTML embed - store raw HTML
          const titleMatch = cleanBlock.match(/alt\s*=\s*(["'])(.*?)\1/i);
          return { 
            title: titleMatch?.[2] || 'Tableau Dashboard', 
            url: '', 
            rawHtml: cleanBlock,
            type: 'tableau' as const,
            enabled: isEnabled 
          };
        }
        
        // Check for iframe (Power BI)
        if (cleanBlock.toLowerCase().includes('<iframe')) {
          const srcMatch = cleanBlock.match(/\ssrc\s*=\s*(["'])(.*?)\1/i);
          const titleMatch = cleanBlock.match(/\stitle\s*=\s*(["'])(.*?)\1/i);
          const src = srcMatch?.[2]?.trim();
          const title = titleMatch?.[2]?.trim();
          return { 
            title: title || undefined, 
            url: src || '', 
            type: 'powerbi' as const,
            enabled: isEnabled 
          };
        }

        // Simple title|url format
        const [titlePart, urlPart] = cleanBlock.split('|');
        const title = titlePart?.trim();
        const url = (urlPart || titlePart)?.trim();
        return { title: title || undefined, url: url || '', type: 'iframe' as const, enabled: isEnabled };
      })
      .filter(e => e.url || e.rawHtml);

    const gallery = formData.gallery.split('\n').map(s => s.trim()).filter(Boolean);
    const steps = stepsList.length > 0 ? stepsList.map(s => ({ title: s.title, description: s.description, image: s.image })) : formData.steps.split('\n').map(s => s.trim()).filter(Boolean).map(line => {
      const [previewPart, imagePart] = line.split('|');
      return {
        // legacy fallback: put entire preview part into description
        title: undefined,
        description: (previewPart || '').trim(),
        image: (imagePart || '').trim(),
      };
    });
    const specifications = normalizeSpecificationRows(specificationsList);
    
    const projectData: any = { projectType: formData.projectType, sectionOrder: formData.sectionOrder };
    if (allowed.includes('title')) projectData.title = formData.title;
    if (allowed.includes('description')) projectData.description = formData.description;
    if (allowed.includes('image')) projectData.image = formData.image;
    if (allowed.includes('technologies')) projectData.technologies = formData.technologies.split(',').map(t => t.trim()).filter(Boolean);
    if (allowed.includes('category')) projectData.category = formData.category;
    if (allowed.includes('subCategory') && formData.subCategory) projectData.subCategory = formData.subCategory;
    if (allowed.includes('embedLink') || allowed.includes('modelDemoUrl')) projectData.modelDemoUrl = formData.embedLink || formData.modelDemoUrl || undefined;
    if (allowed.includes('link')) projectData.link = formData.link || undefined;
    if (allowed.includes('github')) projectData.github = formData.github || undefined;
    if (allowed.includes('markdownContent')) projectData.markdownContent = formData.markdownContent || undefined;
    if (allowed.includes('embeds')) projectData.embeds = embeds;
    if (allowed.includes('gallery') && gallery.length > 0) projectData.gallery = gallery;
    if (allowed.includes('steps') && steps.length > 0) projectData.steps = steps;
    projectData.specifications = specifications;

    if (editingId) {
      updateProject(editingId, projectData).then(() => {
        toast.success('Project updated successfully');
        setIsFormOpen(false);
        setShowEditor(false);
        setFormData(emptyForm);
      }).catch((err) => {
        console.error('Error updating project:', err);
        toast.error(err?.message || 'Failed to update project');
      });
    } else {
      addProject(projectData).then(() => {
        toast.success('Project added successfully');
        setIsFormOpen(false);
        setShowEditor(false);
        setFormData(emptyForm);
      }).catch((err) => {
        console.error('Error adding project:', err);
        toast.error(err?.message || 'Failed to add project');
      });
    }
  };

  const ProjectForm: React.FC = () => (
    <form onSubmit={handleSubmit} className="space-y-4 mt-4">
      {/* Project Type Selector */}
      <div>
        <label className="block text-sm font-medium mb-2">Project Type *</label>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setFormData(prev => ({ 
              ...prev, 
              projectType: 'ML',
              category: 'ML',
              subCategory: settings.projectSubCategories['ML']?.[0] || '',
            }))}
            className={`flex-1 px-4 py-3 rounded-lg border text-sm font-medium transition-all ${
              formData.projectType === 'ML'
                ? 'border-primary bg-primary/10 text-primary'
                : 'border-border bg-secondary/30 text-muted-foreground hover:bg-secondary/50'
            }`}
          >
            🤖 ML Project
          </button>
          <button
            type="button"
            onClick={() => setFormData(prev => ({ 
              ...prev, 
              projectType: 'Data Analysis',
              category: 'Data Analysis',
              subCategory: '',
            }))}
            className={`flex-1 px-4 py-3 rounded-lg border text-sm font-medium transition-all ${
              formData.projectType === 'Data Analysis'
                ? 'border-primary bg-primary/10 text-primary'
                : 'border-border bg-secondary/30 text-muted-foreground hover:bg-secondary/50'
            }`}
          >
            📊 Data Analysis
          </button>
          <button
            type="button"
            onClick={() => setFormData(prev => ({
              ...prev,
              projectType: 'MEP',
              category: 'MEP',
              subCategory: '',
              sectionOrder: ['hero', 'steps', 'markdown', 'embeds', 'gallery'],
            }))}
            className={`flex-1 px-4 py-3 rounded-lg border text-sm font-medium transition-all ${
              formData.projectType === 'MEP'
                ? 'border-primary bg-primary/10 text-primary'
                : 'border-border bg-secondary/30 text-muted-foreground hover:bg-secondary/50'
            }`}
          >
            🧭 MEP
          </button>
        </div>
      </div>

      {/* The rest of the form is rendered by reusing the existing JSX from the modal to avoid duplication. */}
      {/* Title, category, description, image, etc. */}
      {/* For brevity, render the same content as the modal by embedding a fragment of the modal form here. */}
      {/* Title */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <TranslationInput
            value={formData.title}
            onChange={(value) => setFormData(prev => ({ ...prev, title: value }))}
            label="Project Title"
            required
            mode="toggle"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">{formData.projectType === 'ML' ? 'Sub-Category *' : 'Category *'}</label>
          <select
            name={formData.projectType === 'ML' ? 'subCategory' : 'category'}
            value={formData.projectType === 'ML' ? formData.subCategory : formData.category}
            onChange={(e) => {
              if (formData.projectType === 'ML') {
                setFormData(prev => ({ ...prev, subCategory: e.target.value }));
              } else {
                setFormData(prev => ({ ...prev, category: e.target.value }));
              }
            }}
            className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
            required
          >
            <option value="">-- Select {formData.projectType === 'ML' ? 'Sub-Category' : 'Category'} --</option>
            {formData.projectType === 'ML' ? (
              settings.projectSubCategories['ML']?.map(sub => (
                <option key={sub} value={sub}>{sub}</option>
              ))
            ) : (
              settings.projectSubCategories['Data Analysis']?.map(sub => (
                <option key={sub} value={sub}>{sub}</option>
              ))
            )}
          </select>
        </div>
      </div>

      {/* MEP specific fields (show when projectType === 'MEP') */}
      {formData.projectType === 'MEP' && (
        <>
          <div>
            <label className="block text-sm font-medium mb-2">Category *</label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
              required
            >
              <option value="MEP">MEP</option>
            </select>
            <p className="text-xs text-muted-foreground mt-1">MEP projects are categorized as "MEP"</p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">MEP Sub-Category *</label>
            <select
              name="subCategory"
              value={formData.subCategory}
              onChange={(e) => setFormData(prev => ({ ...prev, subCategory: e.target.value }))}
              className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
              required
            >
              <option value="">-- Select Sub-Category --</option>
              <option value="HVAC">HVAC</option>
              <option value="FireFighthing">FireFighthing</option>
              <option value="Plumbing">Plumbing</option>
            </select>
            <p className="text-xs text-muted-foreground mt-1">You can manage MEP sub-categories later from general settings.</p>
          </div>
        </>
      )}

      {/* Keep remaining fields (description, image, technologies, links, markdown, embeds, gallery, steps, section order) */}
      {/* Description */}
      <div>
        <TranslationInput
          value={formData.description}
          onChange={(value) => setFormData(prev => ({ ...prev, description: value }))}
          label="Project Description"
          type="textarea"
          required
          mode="toggle"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Image URL *</label>
        <Input
          name="image"
          value={formData.image}
          onChange={handleChange}
          placeholder="https://example.com/image.jpg"
          required
        />
      </div>

      {/* Technologies */}
      <div>
        <label className="block text-sm font-medium mb-2">Technologies (comma-separated) *</label>
        <Input
          name="technologies"
          value={formData.technologies}
          onChange={handleChange}
          placeholder="Python, SQL, Tableau"
          required
        />
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-2">Live/Report Link (optional)</label>
          <Input
            name="link"
            value={formData.link}
            onChange={handleChange}
            placeholder="https://example.com"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">GitHub (optional)</label>
          <Input
            name="github"
            value={formData.github}
            onChange={handleChange}
            placeholder="https://github.com/..."
          />
        </div>
      </div>

      {/* ML-specific embed fields */}
      {formData.projectType === 'ML' && (
        <>
          <div>
            <label className="block text-sm font-medium mb-2">Embed Link (Streamlit, Gradio, etc.)</label>
            <Input
              name="embedLink"
              value={formData.embedLink}
              onChange={handleChange}
              placeholder="https://your-app.streamlit.app/"
            />
            <p className="text-xs text-muted-foreground mt-2">✅ Paste your Streamlit, Gradio, or HuggingFace Spaces URL to embed the live model demo</p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Model Demo URL (legacy, use Embed Link above)</label>
            <Input
              name="modelDemoUrl"
              value={formData.modelDemoUrl}
              onChange={handleChange}
              placeholder="https://huggingface.co/spaces/..."
            />
            <p className="text-xs text-muted-foreground mt-1">(Deprecated - use Embed Link instead)</p>
          </div>
        </>
      )}

      <div>
        <label className="block text-sm font-medium mb-2">Markdown Content (optional)</label>
        <Textarea
          name="markdownContent"
          value={formData.markdownContent}
          onChange={handleChange}
          placeholder="## Overview\nWrite your project details in markdown format..."
          rows={6}
          className="font-mono text-sm"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Embeds (optional). Supports Power BI <span className="font-mono">&lt;iframe&gt;</span> and Tableau embeds. Separate multiple embeds with <span className="font-mono">---</span> on a new line.</label>
        <Textarea
          name="embeds"
          value={formData.embeds}
          onChange={handleChange}
          placeholder={`Power BI example:\n[x] <iframe title="Sales Analysis" src="https://app.powerbi.com/view?r=..." width="600" height="373.5" frameborder="0" allowFullScreen="true"></iframe>\n---\nTableau example:\n[x] <div class='tableauPlaceholder'>...</div><script>...</script>\n---\nOr simple format:\n[x] Dashboard Name|https://example.com/embed\n[ ] Disabled Dashboard|https://example.com/embed`}
          rows={8}
          className="font-mono text-sm"
        />
        <p className="text-xs text-muted-foreground mt-1">Use [x] to enable or [ ] to disable embeds. Paste full iframe/Tableau code. Separate multiple embeds with --- on its own line.</p>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Gallery Images (one URL per line, optional)</label>
        <Textarea
          name="gallery"
          value={formData.gallery}
          onChange={handleChange}
          placeholder="https://example.com/screenshot1.jpg\nhttps://example.com/screenshot2.jpg"
          rows={3}
          className="font-mono text-sm"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">MEP Steps (one per line: preview text | image URL)</label>
        <Textarea
          name="steps"
          value={formData.steps}
          onChange={handleChange}
          placeholder={`Step 1 preview text | https://example.com/step1.jpg\nStep 2 preview text | https://example.com/step2.jpg`}
          rows={4}
          className="font-mono text-sm"
        />
        <p className="text-xs text-muted-foreground mt-1">Enter one step per line using a pipe to separate preview text and image URL.</p>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Section Order</label>
        <p className="text-xs text-muted-foreground mb-3">Drag or use arrows to reorder how sections appear on the project page</p>
        <div className="space-y-2">
          {formData.sectionOrder.map((section, index) => (
            <div key={section} className="flex items-center gap-2 p-3 rounded-lg bg-secondary/50 border border-border">
              <GripVertical className="h-4 w-4 text-muted-foreground" />
              <span className="flex-1 capitalize font-medium">{section}</span>
              <div className="flex gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  disabled={index === 0}
                  onClick={() => {
                    const newOrder = [...formData.sectionOrder];
                    [newOrder[index - 1], newOrder[index]] = [newOrder[index], newOrder[index - 1]];
                    setFormData(prev => ({ ...prev, sectionOrder: newOrder }));
                  }}
                >
                  <ArrowUp className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  disabled={index === formData.sectionOrder.length - 1}
                  onClick={() => {
                    const newOrder = [...formData.sectionOrder];
                    [newOrder[index], newOrder[index + 1]] = [newOrder[index + 1], newOrder[index]];
                    setFormData(prev => ({ ...prev, sectionOrder: newOrder }));
                  }}
                >
                  <ArrowDown className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Minimal actions: preview, cancel, submit */}
      <div className="flex gap-3 pt-4">
        <Button type="button" variant="outline" onClick={() => setIsPreviewOpen(true)} className="flex-1">
          Preview
        </Button>
        <Button type="button" variant="outline" onClick={closeEditor} className="flex-1">
          <X className="mr-2 h-4 w-4" />
          Cancel
        </Button>
        <Button type="submit" className="flex-1">
          <Save className="mr-2 h-4 w-4" />
          {editingId ? 'Update' : 'Create'}
        </Button>
      </div>
    </form>
  );

  const handleDelete = () => {
    if (deleteId) {
      deleteProject(deleteId);
      toast.success('Project deleted successfully');
      setDeleteId(null);
    }
  };

  const handleDuplicateProject = (project: Project) => {
    // Create a copy with a new title
    const localizedTitle = parseLocalized(project.title);
    const newFormData = {
      title: serializeLocalized({
        en: `${localizedTitle.en || localizedTitle.ar || 'Project'} (Copy)`,
        ar: localizedTitle.ar ? `${localizedTitle.ar} (نسخة)` : '',
      }),
      description: project.description,
      image: project.image,
      technologies: project.technologies.join(', '),
      category: project.category,
      subCategory: project.subCategory || '',
      projectType: project.projectType,
      modelDemoUrl: project.modelDemoUrl || '',
      embedLink: project.modelDemoUrl || '',
      link: project.link || '',
      github: project.github || '',
      markdownContent: project.markdownContent || '',
      embeds: project.embeds?.map(e => {
        const enabledMark = e.enabled !== false ? '[x]' : '[ ]';
        if (e.rawHtml) return `${enabledMark} ${e.rawHtml}`;
        if (e.url) return `${enabledMark} ${e.title || ''}|${e.url}`;
        return '';
      }).filter(Boolean).join('\n---\n') || '',
      gallery: project.gallery?.join('\n') || '',
      beforeAfterBefore: project.beforeAfter?.before || '',
      beforeAfterAfter: project.beforeAfter?.after || '',
      steps: project.steps?.map(s => `${(s.title || s.description || '')}|${s.image}`).join('\n') || '',
      sectionOrder: project.sectionOrder || [...defaultSectionOrder],
    };
    
    setFormData(newFormData);
    setStepsList(project.steps || []);
      setSpecificationsList((project.specifications || []).map(specification => ({
        ...specification,
        id: createSpecificationId(),
      })));
    setEditingId(null);
    setShowEditor(true);
    toast.success('Project duplicated. Make changes and save as new project.');
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const saveGeneralSettings = async () => {
    const projectSubCategoriesObj = Object.entries(subCategories).reduce((acc, [cat, subs]) => {
      acc[cat] = subs.split(',').map(s => s.trim()).filter(Boolean);
      return acc;
    }, {} as Record<string, string[]>);

    const projectTypeTemplatesObj = Object.entries(projectTypeTemplates).reduce((acc, [cat, fields]) => {
      acc[cat] = Array.isArray(fields) ? fields : (fields as any || '').split(',').map((s: string) => s.trim()).filter(Boolean);
      return acc;
    }, {} as Record<string, string[]>);

    const success = await updateSettings({
      ownerName,
      logoUrl,
      resumeUrl,
      adminPassword,
      projectCategories: categories.split(',').map(c => c.trim()).filter(Boolean),
      projectSubCategories: projectSubCategoriesObj,
      projectTypeTemplates: projectTypeTemplatesObj,
      footerTagline,
    });
    if (success) {
      toast.success('General settings saved');
    } else {
      toast.error('Failed to save general settings');
    }
  };

  const saveContactSettings = async () => {
    const success = await updateContactInfo({
      email: contactEmail,
      phone: contactPhone,
      location: contactLocation,
      linkedin: contactLinkedin,
      github: contactGithub,
      twitter: contactTwitter,
    });
    if (success) {
      toast.success('Contact settings saved');
    } else {
      toast.error('Failed to save contact settings');
    }
  };

  const saveAboutSettings = async () => {
    const success = await updateAboutContent({
      tagline: aboutTagline,
      title: aboutTitle,
      description: aboutDescription,
      longDescription: aboutLongDescription,
      experience: aboutExperience,
      imageUrl: aboutImageUrl,
      experienceItems: experienceItems,
    });
    if (success) {
      toast.success('About settings saved');
    } else {
      toast.error('Failed to save about settings');
    }
  };

  const saveHomeSettings = async () => {
    const success = await updateHomeContent({
      tagline: homeTagline,
      description: homeDescription,
    });
    if (success) {
      toast.success('Home settings saved');
    } else {
      toast.error('Failed to save home settings');
    }
  };

  const saveHomeLayoutSettings = async () => {
    const success = await updateSettings({
      homeWidgetOrder,
      widgetTitles,
    });
    if (success) {
      toast.success('Home layout and widget titles saved');
    } else {
      toast.error('Failed to save home layout');
    }
  };

  const saveSkillsSettings = async () => {
    const success = await updateSkills(skills);
    if (success) {
      toast.success('Skills saved');
    } else {
      toast.error('Failed to save skills');
    }
  };

  const saveCertificationsSettings = async () => {
    const success = await updateCertifications(certifications);
    if (success) {
      toast.success('Certifications saved');
    } else {
      toast.error('Failed to save certifications');
    }
  };

  // Reorder projects by updating displayOrder for the entire list.
  const reorderProjects = async (index: number, direction: 'up' | 'down') => {
    const newProjects = [...projects];
    const [moved] = newProjects.splice(index, 1);
    const insertAt = direction === 'up' ? index - 1 : index + 1;
    newProjects.splice(insertAt, 0, moved);

    // Persist new display order for all affected projects
    await Promise.all(newProjects.map((p, i) => updateProject(p.id, { displayOrder: i })));
  };

  const addSkill = () => {
    setSkills([...skills, { name: '', category: 'MEP Skills', subCategory: 'AutoCAD' }]);
  };

  const removeSkill = (index: number) => {
    setSkills(skills.filter((_, i) => i !== index));
  };

  const updateSkill = (index: number, field: keyof Skill, value: string | number) => {
    const updated = [...skills];
    updated[index] = { ...updated[index], [field]: value };
    setSkills(updated);
  };

  const addCertification = () => {
    setCertifications([...certifications, { title: '', issuer: '', year: new Date().getFullYear().toString() }]);
  };

  const removeCertification = (index: number) => {
    setCertifications(certifications.filter((_, i) => i !== index));
  };

  const updateCertification = (index: number, field: keyof Certification, value: string) => {
    const updated = [...certifications];
    updated[index] = { ...updated[index], [field]: value };
    setCertifications(updated);
  };

  // Calculate allowed fields for the current project type
  const allowed = settings.projectTypeTemplates?.[formData.projectType] || ['title', 'description', 'image', 'technologies', 'category', 'subCategory', 'sectionOrder'];

  return (
    <div className="min-h-screen pt-20 pb-12 bg-gradient-to-b from-background to-secondary/5">
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex items-center justify-between mb-10">
          <div className="space-y-2">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Admin Dashboard
            </h1>
            <p className="text-muted-foreground">Manage your portfolio and content</p>
          </div>
          <Button variant="outline" onClick={handleLogout} className="gap-2">
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>

        <Tabs defaultValue="projects" className="space-y-6">
          <TabsList className="grid h-auto w-full grid-cols-2 gap-2 rounded-3xl border border-border/60 bg-card/70 p-2 backdrop-blur-sm md:grid-cols-5 lg:grid-cols-10 lg:gap-3">
            <TabsTrigger value="projects" className="flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold transition-all data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md">
              <FolderOpen className="h-4 w-4" />
              <span className="hidden sm:inline font-medium">Projects</span>
            </TabsTrigger>
            <TabsTrigger value="general" className="flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold transition-all data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md">
              <Settings className="h-4 w-4" />
              <span className="hidden sm:inline font-medium">General</span>
            </TabsTrigger>
            <TabsTrigger value="project-types" className="flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold transition-all data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md">
              <GripVertical className="h-4 w-4" />
              <span className="hidden sm:inline font-medium">Types</span>
            </TabsTrigger>
            <TabsTrigger value="about" className="flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold transition-all data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md">
              <User className="h-4 w-4" />
              <span className="hidden sm:inline font-medium">About</span>
            </TabsTrigger>
            <TabsTrigger value="home" className="flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold transition-all data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md">
              <FileText className="h-4 w-4" />
              <span className="hidden sm:inline font-medium">Home</span>
            </TabsTrigger>
            <TabsTrigger value="translations" className="flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold transition-all data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md">
              <Copy className="h-4 w-4" />
              <span className="hidden sm:inline font-medium">Headers</span>
            </TabsTrigger>
            <TabsTrigger value="skills" className="flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold transition-all data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md">
              <Zap className="h-4 w-4" />
              <span className="hidden sm:inline font-medium">Skills</span>
            </TabsTrigger>
            <TabsTrigger value="certifications" className="flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold transition-all data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md">
              <Award className="h-4 w-4" />
              <span className="hidden sm:inline font-medium">Certs</span>
            </TabsTrigger>
            <TabsTrigger value="contact" className="flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold transition-all data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md">
              <Mail className="h-4 w-4" />
              <span className="hidden sm:inline font-medium">Contact</span>
            </TabsTrigger>
            <TabsTrigger value="homelayout" className="flex items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold transition-all data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md">
              <GripVertical className="h-4 w-4" />
              <span className="hidden sm:inline font-medium">Layout</span>
            </TabsTrigger>
          </TabsList>

          {/* Projects Tab */}
          <TabsContent value="projects" className="space-y-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold">Projects Management</h2>
                <p className="text-muted-foreground text-sm mt-1">{projects.length} total projects</p>
              </div>
              <Button onClick={() => handleOpenForm()} className="gap-2">
                <Plus className="h-4 w-4" />
                Add New Project
              </Button>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
              {/* Projects List */}
              <div className="xl:col-span-1 h-fit">
                <div className="card-elevated overflow-hidden sticky top-24">
                  <div className="p-4 border-b bg-gradient-to-r from-primary/5 to-transparent">
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search projects..."
                      className="w-full px-3 py-2 border rounded-md bg-background text-sm"
                    />
                  </div>
                  <div className="max-h-[600px] overflow-y-auto">
                    {projects
                      .filter(p => {
                        const q = searchQuery.trim().toLowerCase();
                        if (!q) return true;
                        const titleText = getProjectDisplayText(p.title).toLowerCase();
                        return (
                          titleText.includes(q) ||
                          p.category.toLowerCase().includes(q) ||
                          (p.subCategory || '').toLowerCase().includes(q)
                        );
                      })
                      .map((project, index) => (
                        <div
                          key={project.id}
                          className={`p-3 border-b cursor-pointer transition-all hover:bg-primary/5 ${
                            editingId === project.id ? 'bg-primary/10 border-l-4 border-l-primary' : ''
                          }`}
                          onClick={() => handleOpenForm(project)}
                        >
                          <div className="flex gap-3">
                            <img
                              src={project.image}
                              alt={getProjectDisplayText(project.title)}
                              className="w-12 h-12 object-cover rounded-md flex-shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                              <h4 className="font-medium text-sm truncate">{getProjectDisplayText(project.title)}</h4>
                              <div className="flex gap-1 mt-1 flex-wrap">
                                <span className={`px-2 py-0.5 rounded text-xs font-medium w-fit ${
                                  project.projectType === 'ML'
                                    ? 'bg-accent/20 text-accent'
                                    : project.projectType === 'Data Analysis'
                                    ? 'bg-primary/10 text-primary'
                                    : 'bg-secondary/10 text-secondary'
                                }`}>
                                  {project.projectType === 'ML' ? '🤖' : project.projectType === 'Data Analysis' ? '📊' : '🧭'}
                                </span>
                                <span className="text-xs text-muted-foreground truncate">{project.category}</span>
                              </div>
                            </div>
                            <div className="flex gap-1 flex-shrink-0">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6"
                                disabled={index === 0}
                                onClick={(e) => { e.stopPropagation(); reorderProjects(index, 'up'); }}
                              >
                                <ArrowUp className="h-3 w-3" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6"
                                disabled={index === projects.length - 1}
                                onClick={(e) => { e.stopPropagation(); reorderProjects(index, 'down'); }}
                              >
                                <ArrowDown className="h-3 w-3" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6 text-destructive hover:bg-destructive/10"
                                onClick={(e) => { e.stopPropagation(); setDeleteId(project.id); }}
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-6 w-6 text-primary hover:bg-primary/10"
                                onClick={(e) => { 
                                  e.stopPropagation();
                                  handleDuplicateProject(project);
                                }}
                                title="Duplicate project"
                              >
                                <Copy className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                    {projects.length === 0 && (
                      <div className="text-center py-12 px-4">
                        <p className="text-muted-foreground text-sm">No projects yet</p>
                        <p className="text-xs text-muted-foreground mt-1">Create your first project!</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Form and Preview */}
              <div className="xl:col-span-2 space-y-6">
                {showEditor ? (
                  <div className="card-elevated p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold">{editingId ? 'Edit Project' : 'New Project'}</h3>
                      <Button variant="ghost" size="icon" onClick={closeEditor}>
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="max-h-[calc(100vh-200px)] overflow-y-auto">
                      <AdminProjectForm
                        formData={formData}
                        handleChange={handleChange}
                        handleSubmit={handleSubmit}
                        closeEditor={closeEditor}
                        setIsPreviewOpen={setIsPreviewOpen}
                        editingId={editingId}
                        setFormData={setFormData}
                        settings={settings}
                        stepsList={stepsList}
                        setStepsList={setStepsList}
                        specificationsList={specificationsList}
                        setSpecificationsList={setSpecificationsList}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="card-elevated p-12 flex flex-col items-center justify-center text-center min-h-96">
                    <FolderOpen className="h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No Project Selected</h3>
                    <p className="text-muted-foreground">Select a project from the list or create a new one to get started</p>
                  </div>
                )}
              </div>
            </div>
          </TabsContent>

          {/* General Settings Tab */}
          <TabsContent value="general" className="space-y-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-2xl font-bold">General Settings</h2>
                <p className="text-muted-foreground text-sm mt-1">Configure your portfolio basics</p>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="card-elevated p-6 space-y-6">
                <div>
                  <h3 className="font-semibold mb-4 flex items-center gap-2">
                    <User className="h-4 w-4" />
                    Your Profile
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <TranslationInput
                        value={ownerName}
                        onChange={setOwnerName}
                        label="Your Name"
                        mode="toggle"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">Logo URL (optional)</label>
                      <Input
                        value={logoUrl}
                        onChange={(e) => setLogoUrl(e.target.value)}
                        placeholder="https://example.com/logo.png"
                      />
                      <p className="text-xs text-muted-foreground mt-1">Replace initials in navbar</p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">Resume/CV PDF</label>
                      <Input
                        type="file"
                        accept="application/pdf"
                        onChange={handleResumePdfUpload}
                      />
                      <p className="text-xs text-muted-foreground mt-1">Upload a PDF from your device. It will be stored in the site settings and shown on the About page.</p>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">Resume/CV URL or uploaded data</label>
                      <Input
                        value={resumeUrl}
                        onChange={(e) => setResumeUrl(e.target.value)}
                        placeholder="https://example.com/resume.pdf"
                      />
                      <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                        <span>{resumeUrl.startsWith('data:application/pdf') ? 'A PDF upload is currently selected.' : 'You can paste a remote PDF URL here.'}</span>
                        {resumeUrl && (
                          <Button type="button" variant="ghost" size="sm" className="h-7 px-2" onClick={() => setResumeUrl('')}>
                            Clear resume
                          </Button>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">Admin Password</label>
                      <Input
                        type="password"
                        value={adminPassword}
                        onChange={(e) => setAdminPassword(e.target.value)}
                        placeholder="Admin password"
                      />
                    </div>
                  </div>
                </div>

                <Button onClick={saveGeneralSettings} className="w-full">
                  <Save className="mr-2 h-4 w-4" />
                  Save Profile Settings
                </Button>
              </div>

              <div className="card-elevated p-6 space-y-6">
                <div>
                  <h3 className="font-semibold mb-4 flex items-center gap-2">
                    <Settings className="h-4 w-4" />
                    Site Settings
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Main Categories</label>
                      <Input
                        value={categories}
                        onChange={(e) => setCategories(e.target.value)}
                        placeholder="ML, Data Analysis"
                      />
                      <p className="text-xs text-muted-foreground mt-1">Comma-separated</p>
                    </div>

                    <div>
                      <TranslationInput
                        value={footerTagline}
                        onChange={setFooterTagline}
                        label="Footer Tagline"
                        mode="toggle"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Sub-Categories */}
            <div className="card-elevated p-6 space-y-6">
              <h3 className="font-semibold text-lg">Sub-Categories</h3>
              <p className="text-sm text-muted-foreground">Configure sub-categories for each main category</p>
              <div className="grid gap-4 md:grid-cols-2">
                {categories.split(',').map(cat => {
                  const catTrimmed = cat.trim();
                  return catTrimmed ? (
                    <div key={catTrimmed} className="p-4 rounded-lg border border-border bg-secondary/20">
                      <label className="block text-sm font-semibold mb-2">
                        {catTrimmed === 'ML' ? '🤖 Machine Learning' : '📊 ' + catTrimmed}
                      </label>
                      <Input
                        value={subCategories[catTrimmed] || ''}
                        onChange={(e) => setSubCategories(prev => ({ ...prev, [catTrimmed]: e.target.value }))}
                        placeholder="Separate with commas"
                        className="text-xs"
                      />
                    </div>
                  ) : null;
                })}
              </div>
            </div>
          </TabsContent>

          {/* About Tab */}
          <TabsContent value="about" className="space-y-6">
            <div className="card-elevated p-6 space-y-6">
              <h2 className="text-xl font-semibold">About Page Content</h2>
              
              <div className="grid gap-4">
                <div>
                  <TranslationInput value={aboutTagline} onChange={setAboutTagline} label="Tagline" mode="toggle" />
                </div>

                <div>
                  <TranslationInput value={aboutTitle} onChange={setAboutTitle} label="Title" mode="toggle" />
                </div>

                <div>
                  <TranslationInput value={aboutDescription} onChange={setAboutDescription} label="Short Description" type="textarea" mode="toggle" />
                </div>

                <div>
                  <TranslationInput value={aboutLongDescription} onChange={setAboutLongDescription} label="Long Description" type="textarea" mode="toggle" />
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Years of Experience</label>
                    <Input
                      value={aboutExperience}
                      onChange={(e) => setAboutExperience(e.target.value)}
                      placeholder="5+"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Profile Image URL</label>
                    <Input
                      value={aboutImageUrl}
                      onChange={(e) => setAboutImageUrl(e.target.value)}
                      placeholder="https://example.com/photo.jpg"
                    />
                  </div>
                </div>
              </div>

              <Button onClick={saveAboutSettings}>
                <Save className="mr-2 h-4 w-4" />
                Save About Settings
              </Button>
            </div>

            {/* Experience & Education Items */}
            <div className="card-elevated p-6 space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold">Experience & Education</h2>
                <Button onClick={() => setExperienceItems([...experienceItems, { title: '', company: '', period: '', description: '', type: 'work' }])} size="sm">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Item
                </Button>
              </div>

              <div className="space-y-4">
                {experienceItems.map((item, index) => (
                  <div key={index} className="border border-border rounded-lg p-4 space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">Item {index + 1}</span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setExperienceItems(experienceItems.filter((_, i) => i !== index))}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <TranslationInput
                          value={item.title}
                          onChange={(value) => {
                            const newItems = [...experienceItems];
                            newItems[index].title = value;
                            setExperienceItems(newItems);
                          }}
                          label="Title"
                          mode="toggle"
                        />
                      </div>
                      <div>
                        <TranslationInput
                          value={item.company}
                          onChange={(value) => {
                            const newItems = [...experienceItems];
                            newItems[index].company = value;
                            setExperienceItems(newItems);
                          }}
                          label="Company/Institution"
                          mode="toggle"
                        />
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium mb-2">Period</label>
                        <Input
                          value={item.period}
                          onChange={(e) => {
                            const newItems = [...experienceItems];
                            newItems[index].period = e.target.value;
                            setExperienceItems(newItems);
                          }}
                          placeholder="2022 - Present"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">Type</label>
                        <select
                          value={item.type}
                          onChange={(e) => {
                            const newItems = [...experienceItems];
                            newItems[index].type = e.target.value as 'work' | 'education';
                            setExperienceItems(newItems);
                          }}
                          className="w-full px-3 py-2 border border-border rounded-md bg-background"
                        >
                          <option value="work">Work Experience</option>
                          <option value="education">Education</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <TranslationInput
                        value={item.description}
                        onChange={(value) => {
                          const newItems = [...experienceItems];
                          newItems[index].description = value;
                          setExperienceItems(newItems);
                        }}
                        label="Description"
                        type="textarea"
                        mode="toggle"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <Button onClick={saveAboutSettings}>
                <Save className="mr-2 h-4 w-4" />
                Save Experience & Education
              </Button>
            </div>
          </TabsContent>

          {/* Project Types Tab */}
          <TabsContent value="project-types" className="space-y-6">
            <div className="card-elevated p-6 space-y-6">
              <h2 className="text-xl font-semibold">Project Type Templates</h2>
              <p className="text-sm text-muted-foreground">Define which fields are commonly used for each project type.</p>

              <div className="space-y-3 mt-4">
                {categories.split(',').map(cat => {
                  const catTrimmed = cat.trim();
                  return catTrimmed ? (
                    <div key={catTrimmed} className="p-4 bg-secondary/30 rounded-md border border-border">
                      <label className="block text-sm font-semibold mb-2">{catTrimmed}</label>
                      <div className="grid grid-cols-2 gap-2">
                        {availableTemplateFields.map(field => (
                          <label key={field} className="inline-flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={(projectTypeTemplates[catTrimmed] || []).includes(field)}
                              onChange={(e) => {
                                setProjectTypeTemplates(prev => {
                                  const prevArr = prev[catTrimmed] || [];
                                  const nextArr = e.target.checked ? [...prevArr, field] : prevArr.filter(f => f !== field);
                                  return { ...prev, [catTrimmed]: nextArr };
                                });
                              }}
                            />
                            <span className="text-sm">{field}</span>
                          </label>
                        ))}
                      </div>
                      <p className="text-xs text-muted-foreground mt-2">
                        {(projectTypeTemplates[catTrimmed] || []).length} fields configured
                      </p>
                    </div>
                  ) : null;
                })}
              </div>

              <div className="pt-4">
                <Button onClick={async () => {
                  const projectTypeTemplatesObj = Object.entries(projectTypeTemplates).reduce((acc, [cat, fields]) => {
                    acc[cat] = Array.isArray(fields) ? fields : ((fields as any) || '').toString().split(',').map((s: string) => s.trim()).filter(Boolean);
                    return acc;
                  }, {} as Record<string, string[]>);
                  const success = await updateSettings({ projectTypeTemplates: projectTypeTemplatesObj });
                  if (success) {
                    toast.success('Project type templates saved');
                    // sync local state to normalized arrays
                    setProjectTypeTemplates(projectTypeTemplatesObj);
                  } else toast.error('Failed to save templates');
                }}>
                  <Save className="mr-2 h-4 w-4" />
                  Save Templates
                </Button>
              </div>
            </div>
          </TabsContent>

          {/* Home Tab */}
          <TabsContent value="home" className="space-y-6">
            <div className="card-elevated p-6 space-y-6">
              <h2 className="text-xl font-semibold">Home Page Content</h2>
              
              <div className="grid gap-4">
                <div>
                  <TranslationInput value={homeTagline} onChange={setHomeTagline} label="Tagline" mode="toggle" />
                </div>

                <div>
                  <TranslationInput value={homeDescription} onChange={setHomeDescription} label="Hero Description" type="textarea" mode="toggle" />
                </div>
              </div>

              <Button onClick={saveHomeSettings}>
                <Save className="mr-2 h-4 w-4" />
                Save Home Settings
              </Button>
            </div>
          </TabsContent>

          {/* Headers Translation Tab */}
          <TabsContent value="translations" className="space-y-6">
            <div className="card-elevated p-6 space-y-6">
              <h2 className="text-xl font-semibold">Header Translations</h2>
              <p className="text-muted-foreground text-sm">Edit the site-wide headings in English and Arabic. These values are used across the home, projects, contact, about, and detail pages.</p>

              <div className="grid gap-4 md:grid-cols-2">
                <TranslationInput value={widgetTitles['projects-carousel']} onChange={(value) => setWidgetTitles(prev => ({ ...prev, 'projects-carousel': value, 'featured-projects': value }))} label="Featured Projects" mode="toggle" />
                <TranslationInput value={widgetTitles['hero-get-in-touch'] || widgetTitles['get-in-touch']} onChange={(value) => setWidgetTitles(prev => ({ ...prev, 'hero-get-in-touch': value, 'get-in-touch': value, 'contact-section': value }))} label="Get In Touch (Hero Button)" mode="toggle" />
                <TranslationInput value={widgetTitles['contact-information']} onChange={(value) => setWidgetTitles(prev => ({ ...prev, 'contact-information': value }))} label="Contact Information" mode="toggle" />
                <TranslationInput value={widgetTitles['about-me']} onChange={(value) => setWidgetTitles(prev => ({ ...prev, 'about-me': value, 'about-section': value }))} label="About Me" mode="toggle" />
                <TranslationInput value={widgetTitles['skills-technologies'] || widgetTitles['skills-expertise']} onChange={(value) => setWidgetTitles(prev => ({ ...prev, 'skills-technologies': value, 'skills-expertise': value, 'skills-preview': value }))} label="Skills & Technologies" mode="toggle" />
                <TranslationInput value={widgetTitles['view-all-projects']} onChange={(value) => setWidgetTitles(prev => ({ ...prev, 'view-all-projects': value }))} label="View All Projects" mode="toggle" />
                <TranslationInput value={widgetTitles['my-work']} onChange={(value) => setWidgetTitles(prev => ({ ...prev, 'my-work': value }))} label="My Work" mode="toggle" />
                <TranslationInput value={widgetTitles['featured']} onChange={(value) => setWidgetTitles(prev => ({ ...prev, 'featured': value }))} label="Featured" mode="toggle" />
                <TranslationInput value={widgetTitles['projects']} onChange={(value) => setWidgetTitles(prev => ({ ...prev, 'projects': value }))} label="Projects" mode="toggle" />
                <TranslationInput value={widgetTitles['ml-projects']} onChange={(value) => setWidgetTitles(prev => ({ ...prev, 'ml-projects': value }))} label="ML Projects" mode="toggle" />
                <TranslationInput value={widgetTitles['data-analysis']} onChange={(value) => setWidgetTitles(prev => ({ ...prev, 'data-analysis': value }))} label="Data Analysis" mode="toggle" />
                <TranslationInput value={widgetTitles['mep-projects']} onChange={(value) => setWidgetTitles(prev => ({ ...prev, 'mep-projects': value }))} label="MEP Projects" mode="toggle" />
                <TranslationInput value={widgetTitles['all-types']} onChange={(value) => setWidgetTitles(prev => ({ ...prev, 'all-types': value }))} label="All Types" mode="toggle" />
                <TranslationInput value={widgetTitles['all-categories']} onChange={(value) => setWidgetTitles(prev => ({ ...prev, 'all-categories': value }))} label="All Categories" mode="toggle" />
                <TranslationInput value={widgetTitles['no-projects-found']} onChange={(value) => setWidgetTitles(prev => ({ ...prev, 'no-projects-found': value }))} label="No Projects Found" type="textarea" mode="toggle" />
                <TranslationInput value={widgetTitles['follow-me']} onChange={(value) => setWidgetTitles(prev => ({ ...prev, 'follow-me': value }))} label="Follow Me" mode="toggle" />
                <TranslationInput value={widgetTitles['experience-education']} onChange={(value) => setWidgetTitles(prev => ({ ...prev, 'experience-education': value }))} label="Experience & Education" mode="toggle" />
                <TranslationInput value={widgetTitles['my-values']} onChange={(value) => setWidgetTitles(prev => ({ ...prev, 'my-values': value }))} label="My Values" mode="toggle" />
                <TranslationInput value={widgetTitles['project-details']} onChange={(value) => setWidgetTitles(prev => ({ ...prev, 'project-details': value }))} label="Project Details" mode="toggle" />
                <TranslationInput value={widgetTitles['dashboard-reports']} onChange={(value) => setWidgetTitles(prev => ({ ...prev, 'dashboard-reports': value }))} label="Dashboard & Reports" mode="toggle" />
                <TranslationInput value={widgetTitles['project-steps']} onChange={(value) => setWidgetTitles(prev => ({ ...prev, 'project-steps': value }))} label="Project Steps" mode="toggle" />
                <TranslationInput value={widgetTitles['try-the-model']} onChange={(value) => setWidgetTitles(prev => ({ ...prev, 'try-the-model': value }))} label="Try the Model" mode="toggle" />
                <TranslationInput value={widgetTitles['live-model-demo']} onChange={(value) => setWidgetTitles(prev => ({ ...prev, 'live-model-demo': value }))} label="Live Model Demo" mode="toggle" />
                <TranslationInput value={widgetTitles['view-full-project']} onChange={(value) => setWidgetTitles(prev => ({ ...prev, 'view-full-project': value }))} label="View Full Project" mode="toggle" />
                <TranslationInput value={widgetTitles['code']} onChange={(value) => setWidgetTitles(prev => ({ ...prev, 'code': value }))} label="Code" mode="toggle" />
                <TranslationInput value={widgetTitles['view-report']} onChange={(value) => setWidgetTitles(prev => ({ ...prev, 'view-report': value }))} label="View Report" mode="toggle" />
              </div>

              <Button onClick={saveHomeLayoutSettings}>
                <Save className="mr-2 h-4 w-4" />
                Save Header Translations
              </Button>
            </div>
          </TabsContent>

          {/* Home Layout Tab */}
          <TabsContent value="homelayout" className="space-y-6">
            <div className="card-elevated p-6 space-y-6">
              <h2 className="text-xl font-semibold">Home Page Layout</h2>
              <p className="text-muted-foreground">Reorder the widgets that appear on your home page below the hero section.</p>
              
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Widget Order</h3>
                <p className="text-sm text-muted-foreground">Drag or use arrows to reorder home page widgets</p>
                
                <div className="space-y-3">
                  {homeWidgetOrder.map((widget, index) => (
                    <div key={widget} className="flex items-center gap-3 p-4 rounded-lg bg-secondary/50 border border-border">
                      <GripVertical className="h-5 w-5 text-muted-foreground" />
                      <div className="flex-1">
                        <span className="font-medium capitalize">
                          {widget === 'projects-carousel' ? 'Projects Carousel' : 
                           widget === 'skills-preview' ? 'Skills Preview' : widget}
                        </span>
                        <p className="text-sm text-muted-foreground">
                          {widget === 'projects-carousel' ? 'Featured projects slideshow' : 
                           widget === 'skills-preview' ? 'Skills and expertise overview' : ''}
                        </p>
                      </div>
                      <div className="flex gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          disabled={index === 0}
                          onClick={() => {
                            const newOrder = [...homeWidgetOrder];
                            [newOrder[index - 1], newOrder[index]] = [newOrder[index], newOrder[index - 1]];
                            setHomeWidgetOrder(newOrder);
                          }}
                        >
                          <ArrowUp className="h-4 w-4" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          disabled={index === homeWidgetOrder.length - 1}
                          onClick={() => {
                            const newOrder = [...homeWidgetOrder];
                            [newOrder[index], newOrder[index + 1]] = [newOrder[index + 1], newOrder[index]];
                            setHomeWidgetOrder(newOrder);
                          }}
                        >
                          <ArrowDown className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <Button onClick={saveHomeLayoutSettings}>
                <Save className="mr-2 h-4 w-4" />
                Save Layout
              </Button>
            </div>
          </TabsContent>

          {/* Skills Tab */}
          <TabsContent value="skills" className="space-y-6">
            <div className="card-elevated p-6 space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold">Skills</h2>
                <Button onClick={addSkill} size="sm">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Skill
                </Button>
              </div>

              <div className="rounded-2xl border border-border/60 bg-muted/30 px-4 py-3 text-sm text-muted-foreground">
                Organize skills by main category, sub-category, and skill name. MEP currently uses AutoCAD, while Programming is split into Visualizations, Data Analysis, and Machine Learning.
              </div>
              
              <div className="space-y-4">
                {skills.map((skill, index) => (
                  <div key={index} className="flex items-center gap-4 p-4 rounded-lg bg-secondary/30 border border-border">
                    <div className="flex-1 grid gap-4 md:grid-cols-[1.1fr_0.9fr_0.9fr]">
                      <Input
                        value={skill.name}
                        onChange={(e) => updateSkill(index, 'name', e.target.value)}
                        placeholder="Skill name"
                      />
                      <select
                        value={skill.category}
                        onChange={(e) => {
                          const nextCategory = e.target.value;
                          setSkills(prev => prev.map((currentSkill, skillIndex) => (
                            skillIndex === index
                              ? {
                                  ...currentSkill,
                                  category: nextCategory,
                                  subCategory: getDefaultSkillSubCategory(nextCategory),
                                }
                              : currentSkill
                          )));
                        }}
                        className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                      >
                        {skillCategoryOptions.map(option => (
                          <option key={option} value={option}>{option}</option>
                        ))}
                      </select>
                      <div className="space-y-2">
                        <select
                          value={skillSubCategoryOptions[skill.category]?.includes(skill.subCategory || '') ? skill.subCategory : '__custom__'}
                          onChange={(e) => updateSkill(index, 'subCategory', e.target.value === '__custom__' ? '' : e.target.value)}
                          className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                        >
                          {(skillSubCategoryOptions[skill.category] || []).map(option => (
                            <option key={option} value={option}>{option}</option>
                          ))}
                          <option value="__custom__">Custom sub-category</option>
                        </select>
                        {(!skillSubCategoryOptions[skill.category]?.includes(skill.subCategory || '') || skill.subCategory === '') && (
                          <Input
                            value={skill.subCategory || ''}
                            onChange={(e) => updateSkill(index, 'subCategory', e.target.value)}
                            placeholder="Custom sub-category"
                          />
                        )}
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-destructive hover:text-destructive"
                      onClick={() => removeSkill(index)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>

              <Button onClick={saveSkillsSettings}>
                <Save className="mr-2 h-4 w-4" />
                Save Skills
              </Button>
            </div>
          </TabsContent>

          {/* Certifications Tab */}
          <TabsContent value="certifications" className="space-y-6">
            <div className="card-elevated p-6 space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold">Certifications</h2>
                <Button onClick={addCertification} size="sm">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Certification
                </Button>
              </div>
              
              <div className="space-y-4">
                {certifications.map((cert, index) => (
                  <div key={index} className="flex items-start gap-4 p-4 rounded-lg bg-secondary/30 border border-border">
                    <div className="flex-1 grid sm:grid-cols-2 gap-4">
                      <Input
                        value={cert.title}
                        onChange={(e) => updateCertification(index, 'title', e.target.value)}
                        placeholder="Certification title"
                      />
                      <Input
                        value={cert.issuer}
                        onChange={(e) => updateCertification(index, 'issuer', e.target.value)}
                        placeholder="Issuer"
                      />
                      <Input
                        value={cert.year}
                        onChange={(e) => updateCertification(index, 'year', e.target.value)}
                        placeholder="Year"
                      />
                      <Input
                        value={cert.imageUrl || ''}
                        onChange={(e) => updateCertification(index, 'imageUrl', e.target.value)}
                        placeholder="Image URL (optional)"
                      />
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-destructive hover:text-destructive mt-1"
                      onClick={() => removeCertification(index)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>

              <Button onClick={saveCertificationsSettings}>
                <Save className="mr-2 h-4 w-4" />
                Save Certifications
              </Button>
            </div>
          </TabsContent>

          {/* Contact Tab */}
          <TabsContent value="contact" className="space-y-6">
            <div className="card-elevated p-6 space-y-6">
              <h2 className="text-xl font-semibold">Contact Information</h2>
              
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Email</label>
                  <Input
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="your@email.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Phone</label>
                  <Input
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="+20 123 456 7890"
                  />
                </div>
                <div>
                  <TranslationInput value={contactLocation} onChange={setContactLocation} label="Location" mode="toggle" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">LinkedIn URL</label>
                  <Input
                    value={contactLinkedin}
                    onChange={(e) => setContactLinkedin(e.target.value)}
                    placeholder="https://linkedin.com/in/..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">GitHub URL</label>
                  <Input
                    value={contactGithub}
                    onChange={(e) => setContactGithub(e.target.value)}
                    placeholder="https://github.com/..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Twitter URL</label>
                  <Input
                    value={contactTwitter}
                    onChange={(e) => setContactTwitter(e.target.value)}
                    placeholder="https://twitter.com/..."
                  />
                </div>
              </div>

              <Button onClick={saveContactSettings}>
                <Save className="mr-2 h-4 w-4" />
                Save Contact Settings
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Add/Edit Project Dialog */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? 'Edit Project' : 'Add New Project'}</DialogTitle>
          </DialogHeader>
          <AdminProjectForm
            formData={formData}
            handleChange={handleChange}
            handleSubmit={handleSubmit}
            closeEditor={closeEditor}
            setIsPreviewOpen={setIsPreviewOpen}
            editingId={editingId}
            setFormData={setFormData}
            settings={settings}
            stepsList={stepsList}
            setStepsList={setStepsList}
            specificationsList={specificationsList}
            setSpecificationsList={setSpecificationsList}
          />
        </DialogContent>
      </Dialog>

      {/* Preview Dialog */}
      <AdminProjectPreview
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        formData={formData}
        specifications={specificationsList}
      />

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Project?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the project.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Admin;
