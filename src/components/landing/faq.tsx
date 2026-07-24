import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '../../lib/utils';

const faqs = [
  {
    question: 'What is PromptForge AI?',
    answer: 'PromptForge AI is an intelligent tool that transforms your software project ideas into comprehensive development blueprints. Using advanced AI, it generates detailed documentation including problem statements, architecture design, database schemas, API specifications, development roadmaps, and more.',
  },
  {
    question: 'Is PromptForge AI free to use?',
    answer: 'Yes! PromptForge AI is completely free to use. There are no hidden fees or premium tiers. Generate as many blueprints as you need for your projects.',
  },
  {
    question: 'What type of projects can I generate blueprints for?',
    answer: 'You can generate blueprints for any software project including web applications, mobile apps, APIs, microservices, CLI tools, AI/ML projects, blockchain applications, IoT systems, and more. The AI adapts the blueprint based on your project type.',
  },
  {
    question: 'How long does it take to generate a blueprint?',
    answer: 'Most complete blueprints are generated in under 2 minutes. The AI generates each section in real-time, so you can start reviewing content while the rest is being generated.',
  },
  {
    question: 'Can I download the generated blueprint?',
    answer: 'Yes! You can download your complete blueprint as a Markdown file or PDF. You can also copy individual sections or the entire content to your clipboard.',
  },
  {
    question: 'Is my project data secure?',
    answer: 'Absolutely. Your project ideas and generated blueprints are stored securely in your account. We use industry-standard encryption and follow best practices for data security. You can delete your projects at any time.',
  },
  {
    question: 'Can I regenerate or modify sections?',
    answer: 'Yes! You can regenerate any section of the blueprint if you want different output. You can also manually edit any content after generation to customize it for your needs.',
  },
  {
    question: 'Do I need to create an account?',
    answer: 'Yes, creating an account allows you to save your blueprints, access them later, and manage your project history. Its quick and free!',
  },
];

export function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="py-20 lg:py-32 relative">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
            Frequently Asked <span className="gradient-text">Questions</span>
          </h2>
          <p className="text-lg text-muted-foreground">
            Got questions? We have got answers.
          </p>
        </motion.div>

        {/* FAQ List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="space-y-4"
        >
          {faqs.map((faq, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.05 }}
            >
              <button
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                className="w-full card p-6 text-left transition-all duration-200 hover:border-primary/30"
              >
                <div className="flex items-center justify-between gap-4">
                  <span className="font-semibold">{faq.question}</span>
                  <ChevronDown
                    className={cn(
                      'h-5 w-5 text-muted-foreground transition-transform duration-200',
                      openIndex === index && 'rotate-180'
                    )}
                  />
                </div>
                <AnimatePresence>
                  {openIndex === index && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <p className="mt-4 text-muted-foreground">{faq.answer}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </button>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
