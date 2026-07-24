import { motion } from 'framer-motion';
import {
  FileText,
  Code2,
  Database,
  Cloud,
  Zap,
  Layers,
  GitBranch,
  DollarSign,
  Target,
  Clock,
} from 'lucide-react';

const features = [
  {
    icon: FileText,
    title: 'Problem Statement',
    description: 'AI analyzes your idea and creates a clear problem statement with pain points and impact.',
  },
  {
    icon: Target,
    title: 'Objectives & Scope',
    description: 'Define measurable objectives, success metrics, and project boundaries.',
  },
  {
    icon: Layers,
    title: 'Architecture Design',
    description: 'Get a complete software architecture with component diagrams and design patterns.',
  },
  {
    icon: Database,
    title: 'Database Schema',
    description: 'Comprehensive database design with ER diagrams, tables, and relationships.',
  },
  {
    icon: Code2,
    title: 'API Design',
    description: 'RESTful API endpoints with request/response formats and authentication.',
  },
  {
    icon: GitBranch,
    title: 'Folder Structure',
    description: 'Production-ready folder organization following best practices.',
  },
  {
    icon: Clock,
    title: 'Development Roadmap',
    description: 'Phased development plan with milestones, timelines, and team requirements.',
  },
  {
    icon: Cloud,
    title: 'Docker & AWS Strategy',
    description: 'Containerization strategy and AWS deployment architecture.',
  },
  {
    icon: DollarSign,
    title: 'Cost Estimation',
    description: 'Detailed cost analysis for development and infrastructure.',
  },
  {
    icon: Zap,
    title: 'Real-time Streaming',
    description: 'Watch the AI generate your blueprint section by section in real-time.',
  },
];

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

export function FeaturesSection() {
  return (
    <section id="features" className="py-20 lg:py-32 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
            Everything You Need to
            <span className="gradient-text"> Start Building</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            From problem statement to deployment strategy — get comprehensive documentation
            for every aspect of your software project.
          </p>
        </motion.div>

        {/* Features Grid */}
        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6"
        >
          {features.map((feature) => (
            <motion.div
              key={feature.title}
              variants={item}
              className="group"
            >
              <div className="card-hover p-6 h-full">
                <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                  <feature.icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Bonus Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-16 text-center"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium">
            <Zap className="h-4 w-4" />
            Plus: GitHub README, Tech Stack Recommendations, Future Scope & More
          </div>
        </motion.div>
      </div>
    </section>
  );
}
