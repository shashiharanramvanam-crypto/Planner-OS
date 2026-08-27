'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileEdit,
  X,
  Minimize2,
  Maximize2,
  Check,
  Loader2,
  PlusCircle,
} from 'lucide-react';
import { useScratchpadStore } from '@/stores/useScratchpadStore';
import { useScratchpad } from '@/hooks/useScratchpad';
import { PromoteTaskModal } from '@/components/common/PromoteTaskModal';
import { cn } from '@/lib/utils';

export function Scratchpad() {
  const [isMounted, setIsMounted] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  const {
    isOpen,
    toggleOpen,
    content,
    setContent,
    noteDate,
    setNoteDate,
    isSaving,
    lastSavedAt,
    setSelectedText,
    setIsPromoteModalOpen,
  } = useScratchpadStore();

  useScratchpad();

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) return null;

  const handlePromoteSelected = () => {
    const selection = window.getSelection()?.toString().trim();
    if (selection) {
      setSelectedText(selection);
    } else {
      setSelectedText(content.split('\n')[0]?.replace(/^[-*#]\s*/, '') || '');
    }
    setIsPromoteModalOpen(true);
  };

  return (
    <>
      <div className="fixed bottom-6 right-6 z-50">
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ duration: 0.2 }}
              className={cn(
                'bg-card/95 border border-border shadow-2xl rounded-2xl flex flex-col backdrop-blur-xl overflow-hidden mb-3',
                isExpanded
                  ? 'w-[520px] h-[580px]'
                  : 'w-[360px] sm:w-[400px] h-[460px]'
              )}
            >
              {/* Header */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-border/60 bg-muted/30">
                <div className="flex items-center gap-2">
                  <FileEdit className="w-4 h-4 text-primary" />
                  <span className="font-semibold text-xs text-foreground tracking-tight">
                    Ambient Scratchpad
                  </span>
                  <input
                    type="date"
                    value={noteDate}
                    onChange={(e) => setNoteDate(e.target.value)}
                    className="bg-transparent text-[11px] text-muted-foreground border border-border/40 rounded px-1.5 py-0.5 focus:outline-none focus:border-primary"
                  />
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="p-1 rounded text-muted-foreground hover:text-foreground hover:bg-muted"
                    title={isExpanded ? 'Collapse' : 'Expand'}
                  >
                    {isExpanded ? (
                      <Minimize2 className="w-3.5 h-3.5" />
                    ) : (
                      <Maximize2 className="w-3.5 h-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={toggleOpen}
                    className="p-1 rounded text-muted-foreground hover:text-foreground hover:bg-muted"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Markdown Text Area */}
              <div className="flex-1 p-3 flex flex-col">
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Capture quick thoughts, lecture notes, or markdown task ideas here..."
                  className="w-full flex-1 bg-transparent text-xs sm:text-sm text-foreground placeholder:text-muted-foreground/60 resize-none focus:outline-none font-mono leading-relaxed p-1"
                  spellCheck={false}
                />
              </div>

              {/* Footer / Actions Bar */}
              <div className="px-4 py-2.5 border-t border-border/60 bg-muted/20 flex items-center justify-between text-[11px]">
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  {isSaving ? (
                    <>
                      <Loader2 className="w-3 h-3 animate-spin text-primary" />
                      <span>Autosaving...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-3 h-3 text-emerald-500" />
                      <span>
                        {lastSavedAt
                          ? `Saved ${lastSavedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                          : 'Saved'}
                      </span>
                    </>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handlePromoteSelected}
                  disabled={!content.trim()}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-primary text-primary-foreground font-medium hover:bg-primary/90 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm"
                >
                  <PlusCircle className="w-3 h-3" />
                  <span>Promote to Task</span>
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Floating Ambient Toggle Button */}
        <button
          type="button"
          onClick={toggleOpen}
          className={cn(
            'flex items-center gap-2 px-4 py-3 rounded-full shadow-xl transition-all duration-300 backdrop-blur-md border border-primary/30',
            isOpen
              ? 'bg-muted text-foreground border-border'
              : 'bg-primary text-primary-foreground hover:scale-105 hover:shadow-primary/25 hover:shadow-2xl'
          )}
        >
          <FileEdit className="w-4 h-4" />
          <span className="text-xs font-semibold tracking-wide">
            {isOpen ? 'Close Scrapbook' : 'Ambient Scrapbook'}
          </span>
        </button>
      </div>

      {/* Task Promotion Modal */}
      <PromoteTaskModal />
    </>
  );
}
