'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Task } from '@/lib/flow';

interface ActionsPanelProps {
  tasks: Task[];
  className?: string;
}

export default function ActionsPanel({ tasks, className = '' }: ActionsPanelProps) {
  const getStatusColor = (status: Task['status']) => {
    switch (status) {
      case 'queued':
        return 'bg-yellow-100 text-yellow-800';
      case 'running':
        return 'bg-blue-100 text-blue-800';
      case 'done':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStepStatusColor = (status: Task['steps'][0]['status']) => {
    switch (status) {
      case 'pending':
        return 'bg-gray-100 text-gray-600';
      case 'running':
        return 'bg-blue-100 text-blue-600';
      case 'done':
        return 'bg-green-100 text-green-600';
      case 'failed':
        return 'bg-red-100 text-red-600';
      default:
        return 'bg-gray-100 text-gray-600';
    }
  };

  return (
    <div className={`bg-white border-l border-gray-200 flex flex-col h-full ${className}`}>
      {/* Header */}
      <div className="p-4 border-b border-gray-200 flex-shrink-0">
        <h2 className="text-lg font-semibold text-gray-800">Actions Panel</h2>
        <p className="text-sm text-gray-600">Real task execution log</p>
      </div>

      {/* Tasks - Scrollable Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0">
        <AnimatePresence>
          {tasks.length === 0 ? (
            <div className="text-center text-gray-500 py-8">
              <div className="text-4xl mb-2">🤖</div>
              <p>No actions yet</p>
              <p className="text-sm">Start chatting to see real tasks</p>
            </div>
          ) : (
            tasks.map((task) => (
              <motion.div
                key={task.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="bg-gray-50 rounded-lg p-4 border border-gray-200"
              >
                {/* Task Header */}
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-medium text-gray-800">{task.title}</h3>
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(task.status)}`}
                  >
                    {task.status}
                  </span>
                </div>

                {/* Task Steps */}
                <div className="space-y-2 mb-4">
                  {task.steps.map((step, index) => (
                    <motion.div
                      key={step.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-center space-x-3"
                    >
                      <div className="flex-shrink-0">
                        {step.status === 'running' ? (
                          <motion.div
                            className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full"
                            animate={{ rotate: 360 }}
                            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                          />
                        ) : step.status === 'done' ? (
                          <div className="w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
                            <div className="w-2 h-2 bg-white rounded-full"></div>
                          </div>
                        ) : step.status === 'failed' ? (
                          <div className="w-4 h-4 bg-red-500 rounded-full flex items-center justify-center">
                            <span className="text-white text-xs">✕</span>
                          </div>
                        ) : (
                          <div className="w-4 h-4 bg-gray-300 rounded-full"></div>
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm text-gray-700">{step.description}</p>
                        <p className="text-xs text-gray-500">
                          {new Date(step.timestamp).toLocaleTimeString()}
                        </p>
                      </div>
                      <span
                        className={`px-2 py-1 rounded text-xs ${getStepStatusColor(step.status)}`}
                      >
                        {step.status}
                      </span>
                    </motion.div>
                  ))}
                </div>

                {/* External Links */}
                {task.externalLink && (
                  <div className="mb-4">
                    <a
                      href={task.externalLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center px-3 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      <span className="mr-2">🔗</span>
                      View Cart
                    </a>
                  </div>
                )}

                {/* LinkedIn Profiles */}
                {(task as any).profiles && (task as any).profiles.length > 0 && (
                  <div className="mb-4">
                    <h4 className="text-sm font-medium text-gray-700 mb-2">Potential Dating Matches</h4>
                    <div className="space-y-2">
                      {(task as any).profiles.map((profile: any, index: number) => (
                        <motion.div
                          key={profile.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-3 border border-blue-200"
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <div className="font-medium text-gray-800">{profile.name}</div>
                              <div className="text-sm text-gray-600">{profile.title}</div>
                            </div>
                            <div className="text-right">
                              <div className="text-sm font-medium text-green-600">{profile.compatibility}</div>
                              <div className="text-xs text-gray-500">compatibility</div>
                            </div>
                          </div>
                          <div className="mt-2 flex items-center justify-between">
                            <div className="text-xs text-gray-500">
                              {profile.whatsappSent ? "✅ Sent to contacts" : "📱 Ready to send"}
                            </div>
                            <div className="text-xs text-gray-500">
                              {profile.compatibility >= '90' ? "🔥 Super cracked!" : 
                               profile.compatibility >= '85' ? "⚡ Pretty cracked!" : 
                               "👍 Decently cracked"}
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}

                {/* X Posts */}
                {(task as any).posts && (task as any).posts.length > 0 && (
                  <div className="mb-4">
                    <h4 className="text-sm font-medium text-gray-700 mb-2">X Posts Found</h4>
                    <div className="space-y-3">
                      {(task as any).posts.map((post: any, index: number) => (
                        <motion.div
                          key={post.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-lg p-3 border border-gray-200"
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div className="font-medium text-gray-800 text-sm">{post.title}</div>
                            <div className="text-xs text-gray-500">{post.author}</div>
                          </div>
                          <div className="text-sm text-gray-600 mb-2">{post.summary}</div>
                          <div className="flex items-center justify-between">
                            <a
                              href={post.link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs text-blue-600 hover:text-blue-800"
                            >
                              View Post →
                            </a>
                            <div className="text-xs text-gray-500">
                              {new Date(post.timestamp).toLocaleTimeString()}
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Screenshots */}
                {task.screenshots && task.screenshots.length > 0 && (
                  <div className="mb-4">
                    <h4 className="text-sm font-medium text-gray-700 mb-2">Pizza Ordering Steps</h4>
                    <div className="grid grid-cols-2 gap-2">
                      {task.screenshots.map((screenshot, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: index * 0.1 }}
                          className="bg-gradient-to-br from-orange-50 to-red-50 rounded-lg p-4 text-center border border-orange-200"
                        >
                          <div className="text-3xl mb-2">🍕</div>
                          <div className="text-sm font-medium text-gray-800 mb-1">
                            Step {index + 1}
                          </div>
                          <div className="text-xs text-gray-600">
                            {index === 0 && "Opening pizza menu"}
                            {index === 1 && "Selecting toppings"}
                            {index === 2 && "Adding to cart"}
                            {index === 3 && "Checkout screen"}
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Task Timestamp */}
                <div className="text-xs text-gray-500 border-t border-gray-200 pt-2">
                  Started: {new Date(task.timestamp).toLocaleString()}
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200 bg-gray-50 flex-shrink-0">
        <div className="flex items-center justify-between text-sm text-gray-600">
          <span>Live Mode: ON</span>
          <span className="text-blue-600">✓ Real Actions</span>
        </div>
      </div>
    </div>
  );
}
