import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Edit, Trash2, LogOut, Save, X, Settings, User, FolderOpen, Mail, FileText, GripVertical, ArrowUp, ArrowDown, Award, Zap } from 'lucide-react';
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
  sectionOrder: ProjectSectionType[];
  steps: string;
}

const defaultSectionOrder: ProjectSectionType[] = ['hero', 'markdown', 'embeds', 'gallery'];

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
}

export const AdminProjectForm: React.FC<AdminProjectFormProps> = ({ formData, handleChange, handleSubmit, closeEditor, setIsPreviewOpen, editingId, setFormData, settings, stepsList, setStepsList }) => {
  const allowed = settings.projectTypeTemplates?.[formData.projectType] || ['title', 'description', 'image', 'technologies', 'category', 'subCategory', 'sectionOrder'];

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
            <label className="block text-sm font-medium mb-2">Title {allowed.includes('title') ? '*' : ''}</label>
            <Input
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="Project title"
              required={false}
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

      {allowed.includes('steps') && formData.projectType === 'MEP' && (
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

      {allowed.includes('description') && (
        <div>
          <label className="block text-sm font-medium mb-2">Description</label>
          <Textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Project description"
            rows={3}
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
          <label className="block text-sm font-medium mb-2">Method Execution Plan — Steps</label>
          <p className="text-xs text-muted-foreground mb-3">Add, reorder, and edit each step's title, description, and image.</p>
          <div className="space-y-3">
            {stepsList.map((step, idx) => (
              <div key={idx} className="p-3 border border-border rounded-lg bg-secondary/30">
                <div className="flex items-start gap-3">
                  <div className="flex flex-col items-center gap-2">
                    <div className="h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold">{idx + 1}</div>
                    <div className="flex flex-col gap-1">
                      <Button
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
                    <Input
                      value={step.title || ''}
                      onChange={(e) => {
                        const next = [...stepsList];
                        next[idx] = { ...next[idx], title: e.target.value };
                        setStepsList(next);
                      }}
                      placeholder="Step title (short)"
                      className="mb-2"
                    />
                    <Textarea
                      value={step.description || ''}
                      onChange={(e) => {
                        const next = [...stepsList];
                        next[idx] = { ...next[idx], description: e.target.value };
                        setStepsList(next);
                      }}
                      placeholder="Step details / description"
                      rows={3}
                      className="mb-2"
                    />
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
                      <Button variant="ghost" size="sm" onClick={() => setStepsList(stepsList.filter((_, i) => i !== idx))}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="pt-3">
            <Button onClick={() => setStepsList([...stepsList, { title: '', description: '', image: '' }])}>
              <Plus className="mr-2 h-4 w-4" />
              Add Step
            </Button>
          </div>
        </div>
      )}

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
  const [widgetTitles, setWidgetTitles] = useState(settings.widgetTitles || {
    'projects-carousel': 'Featured Projects',
    'skills-preview': 'Skills & Expertise',
    'about-section': 'About Me',
    'contact-section': 'Get In Touch',
  });

  // Certifications form states
  const [certifications, setCertifications] = useState<Certification[]>(settings.certifications);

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
    setWidgetTitles(settings.widgetTitles || {
      'projects-carousel': 'Featured Projects',
      'skills-preview': 'Skills & Expertise',
      'about-section': 'About Me',
      'contact-section': 'Get In Touch',
    });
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
        steps: project.steps?.map(s => `${(s.title || s.description || '')}|${s.image}`).join('\n') || '',
        sectionOrder: project.sectionOrder || [...defaultSectionOrder],
      });
      setStepsList(project.steps || []);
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
    }
    setIsFormOpen(false);
    setShowEditor(true);
  };

  const availableTemplateFields = [
    'title', 'description', 'image', 'technologies', 'category', 'subCategory',
    'embedLink', 'modelDemoUrl', 'link', 'github', 'markdownContent', 'embeds', 'gallery', 'steps', 'sectionOrder'
  ];

  const closeEditor = () => {
    setShowEditor(false);
    setEditingId(null);
    setFormData(emptyForm);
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
          <label className="block text-sm font-medium mb-2">Title *</label>
          <Input
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="Project title"
            required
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
        <label className="block text-sm font-medium mb-2">Description *</label>
        <Textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Project description"
          rows={3}
          required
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
    setSkills([...skills, { name: '', level: 80, category: 'Programming' }]);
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

  return (
    <div className="min-h-screen pt-20 pb-12">
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">Admin Dashboard</h1>
            <p className="text-muted-foreground">Manage your portfolio</p>
          </div>
          <Button variant="outline" onClick={handleLogout}>
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </Button>
        </div>

        <Tabs defaultValue="projects" className="space-y-6">
          <TabsList className="flex flex-wrap h-auto gap-1">
            <TabsTrigger value="projects" className="flex items-center gap-2">
              <FolderOpen className="h-4 w-4" />
              <span className="hidden sm:inline">Projects</span>
            </TabsTrigger>
            <TabsTrigger value="general" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              <span className="hidden sm:inline">General</span>
            </TabsTrigger>
            <TabsTrigger value="project-types" className="flex items-center gap-2">
              <GripVertical className="h-4 w-4" />
              <span className="hidden sm:inline">Project Types</span>
            </TabsTrigger>
            <TabsTrigger value="about" className="flex items-center gap-2">
              <User className="h-4 w-4" />
              <span className="hidden sm:inline">About</span>
            </TabsTrigger>
            <TabsTrigger value="home" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              <span className="hidden sm:inline">Home</span>
            </TabsTrigger>
            <TabsTrigger value="skills" className="flex items-center gap-2">
              <Zap className="h-4 w-4" />
              <span className="hidden sm:inline">Skills</span>
            </TabsTrigger>
            <TabsTrigger value="certifications" className="flex items-center gap-2">
              <Award className="h-4 w-4" />
              <span className="hidden sm:inline">Certs</span>
            </TabsTrigger>
            <TabsTrigger value="contact" className="flex items-center gap-2">
              <Mail className="h-4 w-4" />
              <span className="hidden sm:inline">Contact</span>
            </TabsTrigger>
            <TabsTrigger value="homelayout" className="flex items-center gap-2">
              <GripVertical className="h-4 w-4" />
              <span className="hidden sm:inline">Home Layout</span>
            </TabsTrigger>
          </TabsList>

          {/* Projects Tab */}
          <TabsContent value="projects" className="space-y-6">
            <div className="flex justify-end">
              <Button onClick={() => handleOpenForm()}>
                <Plus className="mr-2 h-4 w-4" />
                Add Project
              </Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <div className="card-elevated overflow-hidden">
                    <div className="p-4 border-b">
                      <div className="flex items-center justify-between gap-3">
                        <input
                          type="search"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Search projects..."
                          className="w-full md:w-1/2 px-3 py-2 border rounded-md bg-background text-sm"
                        />
                        <div className="hidden md:flex gap-2">
                          <Button onClick={() => { setSearchQuery(''); }} variant="ghost">Clear</Button>
                        </div>
                      </div>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full">
                  <thead className="bg-secondary/50">
                    <tr>
                      <th className="text-left p-4 font-medium w-16">Order</th>
                      <th className="text-left p-4 font-medium">Title</th>
                      <th className="text-left p-4 font-medium">Image</th>
                      <th className="text-left p-4 font-medium">Category</th>
                      <th className="text-left p-4 font-medium hidden md:table-cell">Technologies</th>
                      <th className="text-right p-4 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {projects
                      .filter(p => {
                        const q = searchQuery.trim().toLowerCase();
                        if (!q) return true;
                        return (
                          p.title.toLowerCase().includes(q) ||
                          p.category.toLowerCase().includes(q) ||
                          (p.subCategory || '').toLowerCase().includes(q)
                        );
                      })
                      .map((project, index) => (
                      <tr key={project.id} className="hover:bg-secondary/30 transition-colors">
                        <td className="p-4">
                          <div className="flex flex-col gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6"
                              disabled={index === 0}
                              onClick={async () => { await reorderProjects(index, 'up'); }}
                              aria-label="Move project up"
                            >
                              <ArrowUp className="h-3 w-3" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6"
                              disabled={index === projects.length - 1}
                              onClick={async () => { await reorderProjects(index, 'down'); }}
                              aria-label="Move project down"
                            >
                              <ArrowDown className="h-3 w-3" />
                            </Button>
                          </div>
                        </td>
                        <td className="p-4 font-medium">
                          {inlineEditId === project.id ? (
                            <Input
                              value={inlineEditData.title ?? project.title}
                              onChange={(e) => setInlineEditData(prev => ({ ...prev, title: e.target.value }))}
                            />
                          ) : (
                            project.title
                          )}
                        </td>
                        <td className="p-4">
                          {inlineEditId === project.id ? (
                            <Input
                              value={inlineEditData.image ?? project.image}
                              onChange={(e) => setInlineEditData(prev => ({ ...prev, image: e.target.value }))}
                            />
                          ) : (
                            <img
                              src={project.image}
                              alt={project.title}
                              className="w-16 h-12 object-cover rounded-md"
                            />
                          )}
                        </td>
                        <td className="p-4">
                          <div className="flex flex-col gap-1">
                            <span className={`px-2 py-0.5 rounded-full text-xs font-medium w-fit ${
                              project.projectType === 'ML'
                                ? 'bg-accent/20 text-accent'
                                : project.projectType === 'Data Analysis'
                                ? 'bg-primary/10 text-primary'
                                : 'bg-secondary/10 text-secondary'
                            }`}>
                              {project.projectType === 'ML' ? '🤖 ML' : project.projectType === 'Data Analysis' ? '📊 DA' : '🧭 MEP'}
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground text-xs">
                              {project.category}
                            </span>
                          </div>
                        </td>
                        <td className="p-4 hidden md:table-cell">
                          <div className="flex flex-wrap gap-1">
                            {project.technologies.slice(0, 3).map(tech => (
                              <span key={tech} className="px-2 py-0.5 rounded bg-secondary text-xs font-mono">
                                {tech}
                              </span>
                            ))}
                            {project.technologies.length > 3 && (
                              <span className="px-2 py-0.5 rounded bg-secondary text-xs">
                                +{project.technologies.length - 3}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex justify-end gap-2">
                            {inlineEditId === project.id ? (
                              <>
                                <Button
                                  onClick={async () => {
                                    // save inline
                                    await updateProject(project.id, {
                                      title: inlineEditData.title ?? project.title,
                                      image: inlineEditData.image ?? project.image,
                                    });
                                    setInlineEditId(null);
                                    setInlineEditData({});
                                    toast.success('Project updated');
                                  }}
                                >Save</Button>
                                <Button variant="ghost" onClick={() => { setInlineEditId(null); setInlineEditData({}); }}>Cancel</Button>
                              </>
                            ) : (
                              <>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleOpenForm(project)}
                                >
                                  <Edit className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => { setInlineEditId(project.id); setInlineEditData({ title: project.title, image: project.image, category: project.category, subCategory: project.subCategory }); }}
                                >Quick</Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="text-destructive hover:text-destructive"
                                  onClick={() => setDeleteId(project.id)}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                  </div>

                  {projects.length === 0 && (
                    <div className="text-center py-12">
                      <p className="text-muted-foreground">No projects yet. Add your first project!</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="lg:col-span-1">
                {showEditor ? (
                  <div className="card-elevated p-4">
                    <h3 className="text-lg font-semibold mb-4">{editingId ? 'Edit Project' : 'New Project'}</h3>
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
                    />
                  </div>
                ) : (
                  <div className="card-elevated p-6 flex flex-col items-center justify-center">
                    <p className="text-muted-foreground mb-4">Select a project to edit, or create a new one.</p>
                    <p className="text-sm text-center text-muted-foreground">Click "Add Project" above to create a new project.</p>
                  </div>
                )}
              </div>
              {isPreviewOpen && (
                <AdminProjectPreview isOpen={isPreviewOpen} onClose={() => setIsPreviewOpen(false)} formData={formData} />
              )}
            </div>
          </TabsContent>

          {/* General Settings Tab */}
          <TabsContent value="general" className="space-y-6">
            <div className="card-elevated p-6 space-y-6">
              <h2 className="text-xl font-semibold">General Settings</h2>
              
              <div className="grid gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Your Name</label>
                  <Input
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    placeholder="Your full name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Logo URL (optional)</label>
                  <Input
                    value={logoUrl}
                    onChange={(e) => setLogoUrl(e.target.value)}
                    placeholder="https://example.com/logo.png"
                  />
                  <p className="text-xs text-muted-foreground mt-1">This will replace the initials in the navbar</p>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Resume/CV URL</label>
                  <Input
                    value={resumeUrl}
                    onChange={(e) => setResumeUrl(e.target.value)}
                    placeholder="https://example.com/resume.pdf"
                  />
                  <p className="text-xs text-muted-foreground mt-1">Link to your CV/Resume PDF</p>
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

                <div>
                  <label className="block text-sm font-medium mb-2">Main Categories</label>
                  <p className="text-xs text-muted-foreground mb-2">Currently set to: ML, Data Analysis</p>
                  <Input
                    value={categories}
                    onChange={(e) => setCategories(e.target.value)}
                    placeholder="ML, Data Analysis"
                  />
                  <p className="text-xs text-muted-foreground mt-1">Default categories - modify if needed (comma-separated)</p>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Sub-Categories for Each Category</label>
                  <p className="text-xs text-muted-foreground mb-3">Add specific sub-categories for each main category (comma-separated)</p>
                  <div className="space-y-3">
                    {categories.split(',').map(cat => {
                      const catTrimmed = cat.trim();
                      return catTrimmed ? (
                        <div key={catTrimmed} className="p-4 bg-secondary/30 rounded-md border border-border">
                          <label className="block text-sm font-semibold mb-2">
                            {catTrimmed === 'ML' ? '🤖 Machine Learning' : '📊 ' + catTrimmed}
                          </label>
                          <Input
                            value={subCategories[catTrimmed] || ''}
                            onChange={(e) => setSubCategories(prev => ({ ...prev, [catTrimmed]: e.target.value }))}
                            placeholder={catTrimmed === 'ML' ? "Classification, Regression, NLP, Computer Vision, Time Series, Clustering" : "Data Visualization, Business Intelligence, Data Engineering, Statistical Analysis"}
                          />
                          <p className="text-xs text-muted-foreground mt-2">
                            {(subCategories[catTrimmed] || '').split(',').filter(s => s.trim()).length} sub-categories configured
                          </p>
                        </div>
                      ) : null;
                    })}
                  </div>
                </div>

                {/* Project type templates moved to its own tab */}

                <div>
                  <label className="block text-sm font-medium mb-2">Footer Tagline</label>
                  <Input
                    value={footerTagline}
                    onChange={(e) => setFooterTagline(e.target.value)}
                    placeholder="Data Analyst & Insights Specialist"
                  />
                  <p className="text-xs text-muted-foreground mt-1">Displayed below your name in the footer</p>
                </div>
              </div>

              <Button onClick={saveGeneralSettings}>
                <Save className="mr-2 h-4 w-4" />
                Save General Settings
              </Button>
            </div>
          </TabsContent>

          {/* About Tab */}
          <TabsContent value="about" className="space-y-6">
            <div className="card-elevated p-6 space-y-6">
              <h2 className="text-xl font-semibold">About Page Content</h2>
              
              <div className="grid gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Tagline</label>
                  <Input
                    value={aboutTagline}
                    onChange={(e) => setAboutTagline(e.target.value)}
                    placeholder="About Me"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Title</label>
                  <Input
                    value={aboutTitle}
                    onChange={(e) => setAboutTitle(e.target.value)}
                    placeholder="Passionate About Data-Driven Solutions"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Short Description</label>
                  <Textarea
                    value={aboutDescription}
                    onChange={(e) => setAboutDescription(e.target.value)}
                    rows={3}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Long Description</label>
                  <Textarea
                    value={aboutLongDescription}
                    onChange={(e) => setAboutLongDescription(e.target.value)}
                    rows={4}
                  />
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
                        <label className="block text-sm font-medium mb-2">Title</label>
                        <Input
                          value={item.title}
                          onChange={(e) => {
                            const newItems = [...experienceItems];
                            newItems[index].title = e.target.value;
                            setExperienceItems(newItems);
                          }}
                          placeholder="Senior Data Analyst"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">Company/Institution</label>
                        <Input
                          value={item.company}
                          onChange={(e) => {
                            const newItems = [...experienceItems];
                            newItems[index].company = e.target.value;
                            setExperienceItems(newItems);
                          }}
                          placeholder="Tech Solutions Inc."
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
                      <label className="block text-sm font-medium mb-2">Description</label>
                      <Textarea
                        value={item.description}
                        onChange={(e) => {
                          const newItems = [...experienceItems];
                          newItems[index].description = e.target.value;
                          setExperienceItems(newItems);
                        }}
                        rows={3}
                        placeholder="Describe your role and achievements..."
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
                    acc[cat] = Array.isArray(fields) ? fields : (fields || '').toString().split(',').map((s: string) => s.trim()).filter(Boolean);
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
                  <label className="block text-sm font-medium mb-2">Tagline</label>
                  <Input
                    value={homeTagline}
                    onChange={(e) => setHomeTagline(e.target.value)}
                    placeholder="Data Analyst & Insights Specialist"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Hero Description</label>
                  <Textarea
                    value={homeDescription}
                    onChange={(e) => setHomeDescription(e.target.value)}
                    rows={3}
                  />
                </div>
              </div>

              <Button onClick={saveHomeSettings}>
                <Save className="mr-2 h-4 w-4" />
                Save Home Settings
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
              
              <div className="space-y-4">
                {skills.map((skill, index) => (
                  <div key={index} className="flex items-center gap-4 p-4 rounded-lg bg-secondary/30 border border-border">
                    <div className="flex-1 grid sm:grid-cols-2 gap-4">
                      <Input
                        value={skill.name}
                        onChange={(e) => updateSkill(index, 'name', e.target.value)}
                        placeholder="Skill name"
                      />
                      <Input
                        value={skill.category}
                        onChange={(e) => updateSkill(index, 'category', e.target.value)}
                        placeholder="Category"
                      />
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
                  <label className="block text-sm font-medium mb-2">Location</label>
                  <Input
                    value={contactLocation}
                    onChange={(e) => setContactLocation(e.target.value)}
                    placeholder="Cairo, Egypt"
                  />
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
          />
        </DialogContent>
      </Dialog>

      {/* Preview Dialog */}
      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Project Preview</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="aspect-video rounded-lg overflow-hidden">
              {formData.image ? (
                <img src={formData.image} alt={formData.title} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-muted text-muted-foreground">No image</div>
              )}
            </div>
            <div>
              <h3 className="text-xl font-bold">{formData.title}</h3>
              <p className="text-muted-foreground">{formData.category} • {formData.subCategory}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">{formData.description}</p>
            </div>
            {formData.steps && formData.steps.split('\n').length > 0 && (
              <div>
                <h4 className="font-semibold mb-2">Steps</h4>
                <div className="space-y-3">
                  {formData.steps.split('\n').map((line, i) => {
                    const [preview, img] = line.split('|');
                    return (
                      <div key={i} className="flex items-center gap-3">
                        {img ? (
                          <img src={img.trim()} alt={preview} className="w-20 h-12 object-cover rounded" />
                        ) : (
                          <div className="w-20 h-12 bg-muted rounded" />
                        )}
                        <div>
                          <div className="font-medium">{preview?.trim()}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
            <div className="flex justify-end">
              <Button variant="outline" onClick={() => setIsPreviewOpen(false)}>Close</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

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
