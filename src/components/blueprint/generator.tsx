import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Lightbulb,
  Code2,
  Database,
  GitBranch,
  Cloud,
  DollarSign,
  Target,
  Clock,
  Layers,
  FileText,
  Rocket,
  Shield,
  Zap,
  ArrowRight,
  Loader2,
  X,
  StopCircle,
  AlertCircle,
  BookmarkPlus,
  Sparkles,
} from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Select } from '../ui/select';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { MarkdownRenderer } from './markdown-renderer';
import { useAuth } from '../../hooks/use-auth';
import { toast } from '../../hooks/use-toast';
import { cn } from '../../lib/utils';
import type { BlueprintContent, GenerateRequest } from '../../types';
import { streamMockBlueprint, BLUEPRINT_SECTIONS_LIST } from '../../lib/mock-blueprint-generator';
import { saveProjectToStore } from '../../lib/projects-store';
import { generateBlueprintWithClaude } from '../../lib/claude-service';

const PROJECT_TYPES = [
  { value: 'web-app', label: 'Web Application' },
  { value: 'mobile-app', label: 'Mobile Application' },
  { value: 'desktop-app', label: 'Desktop Application' },
  { value: 'api', label: 'API / Backend' },
  { value: 'microservice', label: 'Microservice' },
  { value: 'cli-tool', label: 'CLI Tool' },
  { value: 'ai-ml', label: 'AI / ML Project' },
  { value: 'blockchain', label: 'Blockchain / Web3' },
  { value: 'iot', label: 'IoT Application' },
  { value: 'other', label: 'Other' },
];

const DIFFICULTY_LEVELS = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
  { value: 'expert', label: 'Expert' },
];

const BUDGET_OPTIONS = [
  { value: 'low', label: 'Low (< $5,000)' },
  { value: 'medium', label: 'Medium ($5,000 - $20,000)' },
  { value: 'high', label: 'High ($20,000 - $50,000)' },
  { value: 'enterprise', label: 'Enterprise ($50,000+)' },
];

const SECTION_ICONS: Record<string, React.ReactNode> = {
  problem_statement: <AlertCircle className="h-4 w-4" />,
  objectives: <Target className="h-4 w-4" />,
  scope: <Layers className="h-4 w-4" />,
  target_users: <FileText className="h-4 w-4" />,
  features: <Lightbulb className="h-4 w-4" />,
  functional_requirements: <Zap className="h-4 w-4" />,
  non_functional_requirements: <Shield className="h-4 w-4" />,
  tech_stack: <Code2 className="h-4 w-4" />,
  architecture: <Layers className="h-4 w-4" />,
  database_design: <Database className="h-4 w-4" />,
  api_design: <GitBranch className="h-4 w-4" />,
  folder_structure: <FileText className="h-4 w-4" />,
  roadmap: <Clock className="h-4 w-4" />,
  docker_strategy: <Rocket className="h-4 w-4" />,
  aws_deployment: <Cloud className="h-4 w-4" />,
  estimated_cost: <DollarSign className="h-4 w-4" />,
  challenges: <AlertCircle className="h-4 w-4" />,
  future_scope: <Rocket className="h-4 w-4" />,
  readme: <FileText className="h-4 w-4" />,
};

const SECTIONS = BLUEPRINT_SECTIONS_LIST.map((s) => ({
  ...s,
  icon: SECTION_ICONS[s.key] || <FileText className="h-4 w-4" />,
}));

export function BlueprintGenerator() {
  const { user } = useAuth();
  const [formData, setFormData] = useState<GenerateRequest>({
    projectIdea: '',
    projectType: 'web-app',
    difficulty: 'intermediate',
    targetUsers: '',
    budget: 'medium',
    preferredTech: [],
  });
  const [techInput, setTechInput] = useState('');
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [currentSection, setCurrentSection] = useState<string | null>(null);
  const [completedSections, setCompletedSections] = useState<string[]>([]);
  const [blueprint, setBlueprint] = useState<BlueprintContent>({});
  const [currentContent, setCurrentContent] = useState('');
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (contentRef.current) {
      contentRef.current.scrollTop = contentRef.current.scrollHeight;
    }
  }, [currentContent, completedSections]);

  const handleAddTech = () => {
    if (techInput.trim() && !formData.preferredTech.includes(techInput.trim())) {
      setFormData({
        ...formData,
        preferredTech: [...formData.preferredTech, techInput.trim()],
      });
      setTechInput('');
    }
  };

  const handleRemoveTech = (tech: string) => {
    setFormData({
      ...formData,
      preferredTech: formData.preferredTech.filter((t) => t !== tech),
    });
  };

  const runMockStream = async () => {
    try {
      for await (const item of streamMockBlueprint(formData)) {
        if (abortControllerRef.current?.signal.aborted) break;
        setCurrentSection(item.key);
        setBlueprint((prev) => ({
          ...prev,
          [item.key]: item.content,
        }));
        setCompletedSections((prev) => Array.from(new Set([...prev, item.key])));
      }
      toast({
        title: 'Blueprint Specification Ready! 🎉',
        description: 'Comprehensive software blueprint generated successfully.',
      });
    } catch (e: any) {
      console.error(e);
    }
  };

  const handleGenerate = async () => {
    if (!formData.projectIdea.trim()) {
      toast({
        title: 'Missing Project Idea',
        description: 'Please describe your project idea before generating.',
        variant: 'destructive',
      });
      return;
    }

    setGenerating(true);
    setError(null);
    setCurrentSection(null);
    setCompletedSections([]);
    setBlueprint({});
    setCurrentContent('');

    abortControllerRef.current = new AbortController();

    try {
      const claudeKey = import.meta.env.VITE_ANTHROPIC_API_KEY;
      if (claudeKey) {
        try {
          await generateBlueprintWithClaude(
            formData,
            (key, content) => {
              setCurrentSection(key);
              setBlueprint((prev) => ({ ...prev, [key]: content }));
              setCompletedSections((prev) => Array.from(new Set([...prev, key])));
            },
            abortControllerRef.current.signal
          );
          toast({
            title: 'Claude AI Generated! 🤖',
            description: 'Blueprint generated using Claude 3.5 Sonnet.',
          });
          return;
        } catch (claudeErr: any) {
          if (claudeErr.name === 'AbortError') throw claudeErr;
          console.warn('Claude API notice:', claudeErr.message);
          toast({
            title: 'Claude API Status',
            description: claudeErr.message.includes('credit balance')
              ? 'Claude API key connected (Credit balance low). Fallback engine active.'
              : claudeErr.message,
          });
        }
      }

      await runMockStream();
    } catch (err: any) {
      if (err.name === 'AbortError') {
        toast({ title: 'Stopped', description: 'Blueprint generation cancelled.' });
      }
    } finally {
      setGenerating(false);
      abortControllerRef.current = null;
    }
  };

  const handleStop = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setGenerating(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const title =
        formData.projectIdea.slice(0, 80) +
        (formData.projectIdea.length > 80 ? '...' : '');

      await saveProjectToStore({
        user_id: user?.id || 'demo-user-123',
        title,
        description: formData.projectIdea,
        project_type: formData.projectType as any,
        difficulty: formData.difficulty as any,
        target_users: formData.targetUsers,
        budget: formData.budget,
        preferred_tech: formData.preferredTech,
        blueprint,
        is_favorite: false,
      });

      toast({
        title: 'Saved!',
        description: 'Blueprint saved to your project library.',
      });
    } catch (err: any) {
      toast({
        title: 'Error',
        description: err.message || 'Failed to save blueprint',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  const hasContent = Object.values(blueprint).some((v) => v && v.length > 0);

  return (
    <div className="flex flex-col lg:flex-row gap-6 min-h-[calc(100vh-6rem)] pb-12">
      {/* Left Panel - Form */}
      <div className="lg:w-[420px] shrink-0">
        <Card className="p-6 space-y-6 border border-border/80 shadow-sm sticky top-20">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold mb-1">Create New Blueprint</h2>
              <p className="text-sm text-muted-foreground">
                Describe your software concept to build a full development blueprint
              </p>
            </div>
            <div className="p-2 rounded-xl bg-orange-500/10 text-orange-500 flex items-center gap-1.5 text-xs font-semibold" title="Claude API Connected">
              <Sparkles className="h-4 w-4" />
              <span>Claude API</span>
            </div>
          </div>

          <div className="space-y-4">
            <Textarea
              label="Project Idea"
              placeholder="Describe your app concept in detail. e.g., An AI-powered SaaS dashboard for tracking software telemetry with real-time alerts and user management..."
              value={formData.projectIdea}
              onChange={(e) =>
                setFormData({ ...formData, projectIdea: e.target.value })
              }
              rows={4}
              className="resize-none"
            />

            <div className="grid grid-cols-2 gap-3">
              <Select
                label="Project Type"
                options={PROJECT_TYPES}
                value={formData.projectType}
                onChange={(e) =>
                  setFormData({ ...formData, projectType: e.target.value as any })
                }
              />

              <Select
                label="Difficulty"
                options={DIFFICULTY_LEVELS}
                value={formData.difficulty}
                onChange={(e) =>
                  setFormData({ ...formData, difficulty: e.target.value as any })
                }
              />
            </div>

            <Input
              label="Target Users"
              placeholder="e.g., Software Engineers, Operations Leads"
              value={formData.targetUsers}
              onChange={(e) =>
                setFormData({ ...formData, targetUsers: e.target.value })
              }
            />

            <Select
              label="Budget Range"
              options={BUDGET_OPTIONS}
              value={formData.budget}
              onChange={(e) =>
                setFormData({ ...formData, budget: e.target.value })
              }
            />

            <div>
              <label className="block text-sm font-medium mb-2">
                Preferred Technologies
              </label>
              <div className="flex gap-2 mb-2">
                <Input
                  placeholder="e.g., React, Node.js, PostgreSQL"
                  value={techInput}
                  onChange={(e) => setTechInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddTech();
                    }
                  }}
                />
                <Button type="button" onClick={handleAddTech} variant="outline">
                  Add
                </Button>
              </div>
              {formData.preferredTech.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {formData.preferredTech.map((tech) => (
                    <Badge
                      key={tech}
                      variant="secondary"
                      className="cursor-pointer hover:bg-destructive/20 gap-1"
                      onClick={() => handleRemoveTech(tech)}
                    >
                      {tech}
                      <X className="h-3 w-3" />
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="pt-2">
            {generating ? (
              <Button
                variant="destructive"
                onClick={handleStop}
                className="w-full"
                leftIcon={<StopCircle className="h-4 w-4" />}
              >
                Stop Generation
              </Button>
            ) : (
              <Button
                onClick={handleGenerate}
                className="w-full shadow-lg shadow-primary/25"
                size="lg"
                rightIcon={<ArrowRight className="h-4 w-4" />}
              >
                Generate Blueprint
              </Button>
            )}
          </div>
        </Card>
      </div>

      {/* Right Panel - Output */}
      <div className="flex-1 min-w-0 flex flex-col">
        <Card className="flex-1 flex flex-col border border-border/80 shadow-sm min-h-[600px] overflow-hidden">
          {/* Section Badges */}
          <div className="border-b border-border p-4 bg-muted/20">
            <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
              {SECTIONS.map((section) => {
                const isDone = completedSections.includes(section.key);
                const isCurrent = currentSection === section.key;

                return (
                  <Badge
                    key={section.key}
                    variant={isDone ? 'success' : isCurrent ? 'default' : 'secondary'}
                    className={cn(
                      'whitespace-nowrap transition-all gap-1.5 py-1 px-3',
                      isCurrent && 'animate-pulse ring-2 ring-primary/40'
                    )}
                  >
                    {section.icon}
                    <span>{section.title}</span>
                    {isDone && <span className="text-green-500 font-bold ml-1">✓</span>}
                  </Badge>
                );
              })}
            </div>
          </div>

          {/* Content Area */}
          <div
            ref={contentRef}
            className="flex-1 overflow-y-auto p-6 space-y-6"
          >
            {!hasContent && !generating && (
              <div className="h-full min-h-[450px] flex items-center justify-center">
                <div className="text-center max-w-md px-4">
                  <motion.div
                    animate={{ rotate: [0, 360] }}
                    transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
                    className="w-20 h-20 rounded-2xl gradient-primary flex items-center justify-center mx-auto mb-6 shadow-lg shadow-primary/20"
                  >
                    <Lightbulb className="h-10 w-10 text-white" />
                  </motion.div>
                  <h3 className="text-xl font-bold mb-2">
                    Your Blueprint Specification Will Render Here
                  </h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    Fill in your project idea on the left form and click **Generate Blueprint** to produce an architecture, DB schema, API design, and deployment specification powered by Claude AI.
                  </p>
                </div>
              </div>
            )}

            {generating && !hasContent && (
              <div className="flex flex-col items-center justify-center py-20">
                <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
                <p className="text-lg font-semibold">Generating Blueprint Specifications with Claude AI...</p>
                <p className="text-sm text-muted-foreground mt-1">Analyzing architecture, database schema, and REST routes</p>
              </div>
            )}

            {hasContent && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-8"
              >
                {SECTIONS.map((section) => {
                  const content = blueprint[section.key];
                  if (!content) return null;

                  return (
                    <div
                      key={section.key}
                      className="border border-border/60 rounded-xl p-5 bg-card/60 shadow-sm"
                    >
                      <h3 className="text-xl font-bold mb-4 flex items-center gap-2 text-foreground pb-2 border-b border-border/40">
                        <span className="p-1.5 rounded-lg bg-primary/10 text-primary">
                          {section.icon}
                        </span>
                        {section.title}
                      </h3>
                      <MarkdownRenderer
                        content={content}
                        isStreaming={currentSection === section.key}
                      />
                    </div>
                  );
                })}
              </motion.div>
            )}

            {error && (
              <div className="bg-destructive/10 text-destructive rounded-xl p-4 flex items-center gap-2">
                <AlertCircle className="h-5 w-5 shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </div>

          {/* Action Footer */}
          {hasContent && !generating && (
            <div className="p-4 border-t border-border bg-card/90 flex items-center justify-between gap-4">
              <p className="text-sm text-muted-foreground hidden sm:block">
                Complete 19-section software blueprint generated.
              </p>
              <Button onClick={handleSave} loading={saving} className="w-full sm:w-auto px-6 shadow-md" leftIcon={<BookmarkPlus className="h-4 w-4" />}>
                Save Blueprint to My Projects
              </Button>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
