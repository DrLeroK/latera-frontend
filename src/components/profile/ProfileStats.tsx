// src/components/profile/ProfileStats.tsx
'use client';

import { motion } from 'framer-motion';
import { 
  Briefcase, 
  Clock, 
  CheckCircle, 
  Star, 
  MessageSquare,
  TrendingUp 
} from 'lucide-react';

interface ProfileStatsProps {
  stats?: {
    totalProjects?: number;
    completedProjects?: number;
    activeProjects?: number;
    totalReviews?: number;
    responseRate?: number;
    memberSince?: string;
  };
}

export default function ProfileStats({ stats }: ProfileStatsProps) {
  const defaultStats = {
    totalProjects: 0,
    completedProjects: 0,
    activeProjects: 0,
    totalReviews: 0,
    responseRate: 95,
    memberSince: '2024',
    ...stats
  };

  const statItems = [
    {
      icon: Briefcase,
      label: 'Total Projects',
      value: defaultStats.totalProjects,
      color: 'from-blue-500 to-cyan-500',
      bgColor: 'bg-blue-500/20'
    },
    {
      icon: CheckCircle,
      label: 'Completed',
      value: defaultStats.completedProjects,
      color: 'from-green-500 to-emerald-500',
      bgColor: 'bg-green-500/20'
    },
    {
      icon: Clock,
      label: 'Active',
      value: defaultStats.activeProjects,
      color: 'from-amber-500 to-orange-500',
      bgColor: 'bg-amber-500/20'
    },
    {
      icon: Star,
      label: 'Reviews',
      value: defaultStats.totalReviews,
      color: 'from-purple-500 to-pink-500',
      bgColor: 'bg-purple-500/20'
    },
    {
      icon: MessageSquare,
      label: 'Response Rate',
      value: `${defaultStats.responseRate}%`,
      color: 'from-indigo-500 to-blue-500',
      bgColor: 'bg-indigo-500/20'
    },
    {
      icon: TrendingUp,
      label: 'Member Since',
      value: defaultStats.memberSince,
      color: 'from-gray-600 to-gray-800',
      bgColor: 'bg-gray-500/20'
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {statItems.map((item, index) => {
        const Icon = item.icon;
        return (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            className="bg-white rounded-2xl border border-gray-200 shadow-lg p-6 hover:shadow-xl transition-shadow duration-300"
          >
            <div className="flex items-start justify-between mb-4">
              <div className={`p-3 ${item.bgColor} rounded-xl`}>
                <Icon className="h-6 w-6 text-gray-900" />
              </div>
              <span className={`text-sm font-semibold bg-gradient-to-r ${item.color} bg-clip-text text-transparent`}>
                {item.label}
              </span>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-2">{item.value}</div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: '100%' }}
                transition={{ duration: 1, delay: index * 0.1 + 0.5 }}
                className={`h-full bg-gradient-to-r ${item.color}`}
              />
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}