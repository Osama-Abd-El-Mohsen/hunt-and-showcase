import React from 'react';
import { Progress } from '@/components/ui/progress';

const skillCategories = [
  {
    title: 'Programming Languages',
    skills: [
      { name: 'Python', level: 95 },
      { name: 'SQL', level: 90 },
      { name: 'R', level: 80 },
      { name: 'JavaScript', level: 75 },
    ],
  },
  {
    title: 'Data Analysis & ML',
    skills: [
      { name: 'Pandas / NumPy', level: 95 },
      { name: 'Scikit-learn', level: 88 },
      { name: 'TensorFlow', level: 75 },
      { name: 'Statistical Analysis', level: 92 },
    ],
  },
  {
    title: 'Visualization Tools',
    skills: [
      { name: 'Tableau', level: 90 },
      { name: 'Power BI', level: 85 },
      { name: 'Matplotlib / Seaborn', level: 92 },
      { name: 'Plotly', level: 80 },
    ],
  },
  {
    title: 'Databases & Big Data',
    skills: [
      { name: 'PostgreSQL', level: 88 },
      { name: 'MongoDB', level: 75 },
      { name: 'Apache Spark', level: 70 },
      { name: 'ETL Pipelines', level: 85 },
    ],
  },
];

const tools = [
  'Python', 'SQL', 'Tableau', 'Power BI', 'Excel', 'Jupyter',
  'Git', 'Docker', 'AWS', 'Airflow', 'dbt', 'Snowflake',
];

const Skills: React.FC = () => {
  return (
    <div className="min-h-screen pt-20">
      <section className="py-20 md:py-32 relative overflow-hidden">
        <div className="absolute inset-0 data-dots opacity-30" />
        
        <div className="container mx-auto px-4 md:px-6 relative z-10">
          <div className="text-center mb-16 animate-slide-up">
            <span className="inline-block px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              Expertise
            </span>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Skills & <span className="gradient-text">Technologies</span>
            </h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              A comprehensive overview of my technical skills and the tools I use to deliver data-driven solutions.
            </p>
          </div>

          {/* Skills Grid */}
          <div className="grid md:grid-cols-2 gap-8 mb-20">
            {skillCategories.map((category, categoryIndex) => (
              <div
                key={category.title}
                className="card-elevated p-8 animate-slide-up"
                style={{ animationDelay: `${categoryIndex * 0.1}s` }}
              >
                <h3 className="text-xl font-semibold mb-6">{category.title}</h3>
                <div className="space-y-6">
                  {category.skills.map((skill) => (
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
            ))}
          </div>

          {/* Tools Section */}
          <div className="text-center">
            <h2 className="text-2xl font-bold mb-8">Tools & Technologies</h2>
            <div className="flex flex-wrap justify-center gap-3">
              {tools.map((tool, index) => (
                <span
                  key={tool}
                  className="px-4 py-2 rounded-full bg-secondary text-secondary-foreground font-mono text-sm hover:bg-primary hover:text-primary-foreground transition-colors cursor-default animate-fade-in"
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  {tool}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Certifications Section */}
      <section className="py-20 bg-card border-y border-border/50">
        <div className="container mx-auto px-4 md:px-6">
          <h2 className="text-3xl font-bold mb-12 text-center">Certifications</h2>
          
          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {[
              {
                title: 'Google Data Analytics',
                issuer: 'Google',
                year: '2023',
              },
              {
                title: 'AWS Certified Cloud Practitioner',
                issuer: 'Amazon Web Services',
                year: '2022',
              },
              {
                title: 'Tableau Desktop Specialist',
                issuer: 'Tableau',
                year: '2022',
              },
            ].map((cert, index) => (
              <div key={index} className="card-elevated p-6 text-center">
                <div className="text-3xl mb-3">🏆</div>
                <h3 className="font-semibold mb-1">{cert.title}</h3>
                <p className="text-sm text-muted-foreground">{cert.issuer}</p>
                <p className="text-xs text-primary mt-2">{cert.year}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Skills;
