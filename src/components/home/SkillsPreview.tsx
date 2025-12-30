import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';

const topSkills = [
  { name: 'Python', level: 95 },
  { name: 'SQL', level: 90 },
  { name: 'Power BI', level: 85 },
  { name: 'Tableau', level: 90 },
];

const tools = ['Python', 'SQL', 'Tableau', 'Power BI', 'Excel', 'Jupyter', 'Git', 'Docker'];

const SkillsPreview: React.FC = () => {
  return (
    <section className="py-20 md:py-32 bg-card border-y border-border/50">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center mb-12">
          <span className="inline-block px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
            Expertise
          </span>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Skills & <span className="gradient-text">Technologies</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            A quick overview of my core technical skills and tools.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-12 max-w-4xl mx-auto mb-12">
          <div className="card-elevated p-8">
            <h3 className="text-xl font-semibold mb-6">Core Skills</h3>
            <div className="space-y-6">
              {topSkills.map((skill) => (
                <div key={skill.name}>
                  <div className="flex justify-between mb-2">
                    <span className="text-sm font-medium">{skill.name}</span>
                    <span className="text-sm text-muted-foreground">{skill.level}%</span>
                  </div>
                  <Progress value={skill.level} className="h-2" />
                </div>
              ))}
            </div>
          </div>

          <div className="card-elevated p-8">
            <h3 className="text-xl font-semibold mb-6">Tools & Tech</h3>
            <div className="flex flex-wrap gap-3">
              {tools.map((tool) => (
                <span
                  key={tool}
                  className="px-4 py-2 rounded-full bg-secondary text-secondary-foreground font-mono text-sm"
                >
                  {tool}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="text-center">
          <Button asChild variant="outline" size="lg">
            <Link to="/skills">
              View All Skills <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default SkillsPreview;
