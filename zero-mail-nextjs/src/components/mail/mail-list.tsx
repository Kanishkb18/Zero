'use client';

import { useState } from 'react';
import { formatDateTime, truncateText } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Loader2, Star, Paperclip } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Thread {
  id: string;
  snippet: string;
  historyId: string;
}

interface MailListProps {
  threads: Thread[];
  isLoading: boolean;
  error: any;
  selectedThreadId: string | null;
  selectedThreadIds: string[];
  onThreadSelect: (threadId: string) => void;
  onThreadsSelect: (threadIds: string[]) => void;
}

interface ThreadItemProps {
  thread: Thread;
  isSelected: boolean;
  isChecked: boolean;
  onSelect: () => void;
  onCheck: (checked: boolean) => void;
}

function ThreadItem({ thread, isSelected, isChecked, onSelect, onCheck }: ThreadItemProps) {
  return (
    <div
      className={cn(
        'flex items-center gap-3 p-3 border-b hover:bg-muted/50 cursor-pointer transition-colors',
        isSelected && 'bg-muted'
      )}
      onClick={onSelect}
    >
      <Checkbox
        checked={isChecked}
        onCheckedChange={onCheck}
        onClick={(e) => e.stopPropagation()}
      />
      
      <div className="flex-1 min-w-0 space-y-1">
        <div className="flex items-center gap-2">
          <span className="font-medium text-sm truncate">
            Thread {thread.id.substring(0, 8)}
          </span>
          <Star className="h-3 w-3 text-muted-foreground" />
        </div>
        
        <p className="text-sm text-muted-foreground line-clamp-2">
          {truncateText(thread.snippet, 100)}
        </p>
        
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>{formatDateTime(Date.now())}</span>
          {Math.random() > 0.7 && <Paperclip className="h-3 w-3" />}
        </div>
      </div>
    </div>
  );
}

export function MailList({
  threads,
  isLoading,
  error,
  selectedThreadId,
  selectedThreadIds,
  onThreadSelect,
  onThreadsSelect,
}: MailListProps) {
  const [selectAll, setSelectAll] = useState(false);

  const handleSelectAll = (checked: boolean) => {
    setSelectAll(checked);
    if (checked) {
      onThreadsSelect(threads.map(t => t.id));
    } else {
      onThreadsSelect([]);
    }
  };

  const handleThreadCheck = (threadId: string, checked: boolean) => {
    if (checked) {
      onThreadsSelect([...selectedThreadIds, threadId]);
    } else {
      onThreadsSelect(selectedThreadIds.filter(id => id !== threadId));
      setSelectAll(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full space-y-4">
        <p className="text-sm text-destructive">Failed to load emails</p>
        <Button variant="outline" onClick={() => window.location.reload()}>
          Retry
        </Button>
      </div>
    );
  }

  if (!threads.length) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-sm text-muted-foreground">No emails found</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-3 p-3 border-b bg-background/95">
        <Checkbox
          checked={selectAll}
          onCheckedChange={handleSelectAll}
        />
        <span className="text-sm text-muted-foreground">
          {threads.length} conversations
        </span>
        {selectedThreadIds.length > 0 && (
          <Badge variant="secondary">
            {selectedThreadIds.length} selected
          </Badge>
        )}
      </div>

      {/* Thread List */}
      <div className="flex-1 overflow-auto">
        {threads.map((thread) => (
          <ThreadItem
            key={thread.id}
            thread={thread}
            isSelected={selectedThreadId === thread.id}
            isChecked={selectedThreadIds.includes(thread.id)}
            onSelect={() => onThreadSelect(thread.id)}
            onCheck={(checked) => handleThreadCheck(thread.id, checked)}
          />
        ))}
      </div>
    </div>
  );
}
