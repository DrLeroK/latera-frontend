'use client';

import React from 'react';
import { Activity, Users, Calendar, TrendingUp } from 'lucide-react';

interface ActivityLogsStatsProps {
  stats: {
    total: number;
    today: number;
    users: number;
    models: Record<string, number>;
    actions: Record<string, number>;
  };
}

export default function ActivityLogsStats({ stats }: ActivityLogsStatsProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-4 sm:mb-6">
      {/* Total Logs */}
      <div className="bg-white border border-gray-200 rounded-lg p-4 sm:p-6">
        <div className="flex items-center justify-between">
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-medium text-gray-600 truncate">Total Logs</p>
            <p className="text-xl sm:text-2xl lg:text-3xl font-bold mt-1 sm:mt-2 text-gray-900">
              {stats?.total?.toLocaleString() || 0}
            </p>
          </div>
          <Activity className="h-5 w-5 sm:h-6 sm:w-6 lg:h-8 lg:w-8 text-gray-400 flex-shrink-0" />
        </div>
        <div className="mt-2 text-xs sm:text-sm text-gray-600">
          All-time activity records
        </div>
      </div>

      {/* Today's Logs */}
      <div className="bg-white border border-gray-200 rounded-lg p-4 sm:p-6">
        <div className="flex items-center justify-between">
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-medium text-gray-600 truncate">Today's Logs</p>
            <p className="text-xl sm:text-2xl lg:text-3xl font-bold mt-1 sm:mt-2 text-gray-900">
              {stats?.today?.toLocaleString() || 0}
            </p>
          </div>
          <Calendar className="h-5 w-5 sm:h-6 sm:w-6 lg:h-8 lg:w-8 text-green-400 flex-shrink-0" />
        </div>
        <div className="mt-2 text-xs sm:text-sm text-gray-600">
          Activities in last 24 hours
        </div>
      </div>

      {/* Active Users */}
      <div className="bg-white border border-gray-200 rounded-lg p-4 sm:p-6">
        <div className="flex items-center justify-between">
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-medium text-gray-600 truncate">Active Users</p>
            <p className="text-xl sm:text-2xl lg:text-3xl font-bold mt-1 sm:mt-2 text-gray-900">
              {stats?.users?.toLocaleString() || 0}
            </p>
          </div>
          <Users className="h-5 w-5 sm:h-6 sm:w-6 lg:h-8 lg:w-8 text-blue-400 flex-shrink-0" />
        </div>
        <div className="mt-2 text-xs sm:text-sm text-gray-600">
          Unique users with activity
        </div>
      </div>

      {/* Daily Average */}
      <div className="bg-white border border-gray-200 rounded-lg p-4 sm:p-6">
        <div className="flex items-center justify-between">
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-medium text-gray-600 truncate">Daily Average</p>
            <p className="text-xl sm:text-2xl lg:text-3xl font-bold mt-1 sm:mt-2 text-gray-900">
              {stats?.total > 0 ? Math.round(stats.total / 30) : 0}
            </p>
          </div>
          <TrendingUp className="h-5 w-5 sm:h-6 sm:w-6 lg:h-8 lg:w-8 text-purple-400 flex-shrink-0" />
        </div>
        <div className="mt-2 text-xs sm:text-sm text-gray-600">
          Average logs per day (30-day)
        </div>
      </div>
    </div>
  );
}
