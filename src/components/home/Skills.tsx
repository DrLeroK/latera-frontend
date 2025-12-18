// src/components/home/Skills.tsx - Alternative Clean Version
'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { LayoutTemplate, Server, Database, Palette, Cloud, Terminal } from 'lucide-react';

const skills = [
  {
    category: 'Frontend',
    icon: LayoutTemplate,
    mainTech: ['React', 'Next.js'],
    otherTech: ['TypeScript', 'Tailwind CSS', 'Framer Motion'],
    level: 95,
    color: 'from-blue-500 to-purple-500'
  },
  {
    category: 'Backend',
    icon: Server,
    mainTech: ['Django', 'Laravel'],
    otherTech: ['Python', 'REST APIs', 'GraphQL'],
    level: 90,
    color: 'from-green-500 to-emerald-500'
  },
  {
    category: 'Database',
    icon: Database,
    mainTech: ['PostgreSQL', 'MongoDB'],
    otherTech: ['Redis', 'Prisma', 'SQL'],
    level: 85,
    color: 'from-cyan-500 to-blue-500'
  },
  {
    category: 'Design',
    icon: Palette,
    mainTech: ['Figma', 'UI/UX'],
    otherTech: ['Responsive', 'Prototyping', 'Design Systems'],
    level: 80,
    color: 'from-pink-500 to-purple-500'
  },
  {
    category: 'DevOps',
    icon: Cloud,
    mainTech: ['Docker', 'AWS'],
    otherTech: ['Vercel', 'CI/CD', 'Linux'],
    level: 75,
    color: 'from-orange-500 to-red-500'
  },
  {
    category: 'Tools',
    icon: Terminal,
    mainTech: ['Git', 'VS Code'],
    otherTech: ['Postman', 'Jest', 'Webpack'],
    level: 95,
    color: 'from-gray-800 to-black'
  },
];

export default function Skills() {
  return (
    <section className="relative py-20 sm:py-32 bg-white">
      <div className="absolute inset-0 bg-grid-black/[0.02]" />
      
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl sm:text-5xl font-black mb-4 tracking-tight">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-black to-gray-700">
              Technical Stack
            </span>
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Specialized expertise in modern web technologies
          </p>
        </div>

        {/* Skills Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {skills.map((skill, index) => {
            const Icon = skill.icon;
            return (
              <motion.div
                key={skill.category}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="group"
              >
                <div className="h-full bg-white rounded-2xl p-6 border border-gray-100 hover:border-gray-200 hover:shadow-xl transition-all duration-300">
                  {/* Icon */}
                  <div className="mb-4">
                    <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${skill.color} p-3 inline-flex items-center justify-center shadow-lg`}>
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                  </div>

                  {/* Category */}
                  <h3 className="text-xl font-bold text-gray-900 mb-3">{skill.category}</h3>

                  {/* Main Technologies */}
                  <div className="mb-4">
                    <div className="flex flex-wrap gap-2 mb-2">
                      {skill.mainTech.map((tech) => (
                        <span
                          key={tech}
                          className={`px-3 py-1.5 bg-gradient-to-r ${skill.color} text-white text-sm font-semibold rounded-lg shadow-sm`}
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                    
                    {/* Other Technologies */}
                    <div className="flex flex-wrap gap-1.5">
                      {skill.otherTech.map((tech) => (
                        <span
                          key={tech}
                          className="px-2.5 py-1 bg-gray-50 text-gray-700 text-xs font-medium rounded-lg border border-gray-100"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-6">
                    <div className="flex justify-between text-xs text-gray-500 mb-1">
                      <span>Proficiency</span>
                      <span>{skill.level}%</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${skill.level}%` }}
                        transition={{ duration: 1, delay: 0.3 }}
                        viewport={{ once: true }}
                        className={`h-full rounded-full bg-gradient-to-r ${skill.color}`}
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Summary */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          viewport={{ once: true }}
          className="mt-16 text-center"
        >
          <div className="inline-flex items-center gap-3 px-6 py-3 bg-black text-white rounded-full">
            <span className="text-sm font-medium">3+</span>
            <span className="text-sm">Years combined experience</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
