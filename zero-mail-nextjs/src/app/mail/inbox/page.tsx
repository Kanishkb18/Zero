'use client';

import { useState } from 'react';
import { MailList } from '@/components/mail/mail-list';
import { MailContent } from '@/components/mail/mail-content';
import { MailToolbar } from '@/components/mail/mail-toolbar';
import { trpc } from '@/lib/trpc/client';

export default function InboxPage() {
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);
  const [selectedThreadIds, setSelectedThreadIds] = useState<string[]>([]);

  const {
    data: threadsData,
    isLoading,
    error,
    refetch,
  } = trpc.mail.listThreads.useQuery({
    folder: 'inbox',
    maxResults: 50,
  });

  const {
    data: selectedThread,
    isLoading: isThreadLoading,
  } = trpc.mail.getThread.useQuery(
    { id: selectedThreadId! },
    { enabled: !!selectedThreadId }
  );

  const handleThreadSelect = (threadId: string) => {
    setSelectedThreadId(threadId);
  };

  const handleThreadsSelect = (threadIds: string[]) => {
    setSelectedThreadIds(threadIds);
  };

  return (
    <div className="flex h-full flex-col">
      <MailToolbar
        selectedThreadIds={selectedThreadIds}
        onRefresh={() => refetch()}
        folder="inbox"
      />
      
      <div className="flex flex-1 overflow-hidden">
        <div className="w-1/3 border-r">
          <MailList
            threads={threadsData?.threads || []}
            isLoading={isLoading}
            error={error}
            selectedThreadId={selectedThreadId}
            selectedThreadIds={selectedThreadIds}
            onThreadSelect={handleThreadSelect}
            onThreadsSelect={handleThreadsSelect}
          />
        </div>
        
        <div className="flex-1">
          <MailContent
            thread={selectedThread}
            isLoading={isThreadLoading}
            onRefresh={() => refetch()}
          />
        </div>
      </div>
    </div>
  );
}
