'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Send, ArrowLeft, Paperclip, Save } from 'lucide-react';
import { trpc } from '@/lib/trpc/client';
import { toast } from 'sonner';

export default function ComposePage() {
  const router = useRouter();
  const [to, setTo] = useState('');
  const [cc, setCc] = useState('');
  const [bcc, setBcc] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [showCc, setShowCc] = useState(false);
  const [showBcc, setShowBcc] = useState(false);

  const sendEmailMutation = trpc.mail.sendEmail.useMutation({
    onSuccess: () => {
      toast.success('Email sent successfully!');
      router.push('/mail/inbox');
    },
    onError: (error) => {
      toast.error('Failed to send email: ' + error.message);
    },
  });

  const handleSend = async () => {
    if (!to.trim()) {
      toast.error('Please enter a recipient');
      return;
    }

    if (!subject.trim()) {
      toast.error('Please enter a subject');
      return;
    }

    if (!body.trim()) {
      toast.error('Please enter a message');
      return;
    }

    const emailData = {
      to: to.split(',').map(email => ({ email: email.trim() })),
      subject,
      body,
      ...(cc && { cc: cc.split(',').map(email => ({ email: email.trim() })) }),
      ...(bcc && { bcc: bcc.split(',').map(email => ({ email: email.trim() })) }),
    };

    sendEmailMutation.mutate(emailData);
  };

  const handleBack = () => {
    router.back();
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={handleBack}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-lg font-semibold">Compose</h1>
        </div>
        
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Save className="h-4 w-4 mr-2" />
            Save Draft
          </Button>
          <Button 
            onClick={handleSend}
            disabled={sendEmailMutation.isLoading}
            size="sm"
          >
            <Send className="h-4 w-4 mr-2" />
            {sendEmailMutation.isLoading ? 'Sending...' : 'Send'}
          </Button>
        </div>
      </div>

      {/* Compose Form */}
      <div className="flex-1 overflow-auto p-4">
        <Card>
          <CardContent className="p-6 space-y-4">
            {/* To Field */}
            <div className="space-y-2">
              <label className="text-sm font-medium">To</label>
              <Input
                placeholder="Enter email addresses separated by commas"
                value={to}
                onChange={(e) => setTo(e.target.value)}
              />
            </div>

            {/* CC/BCC Fields */}
            <div className="flex items-center gap-2 text-sm">
              {!showCc && (
                <Button
                  variant="link"
                  size="sm"
                  className="p-0 h-auto"
                  onClick={() => setShowCc(true)}
                >
                  Cc
                </Button>
              )}
              {!showBcc && (
                <Button
                  variant="link"
                  size="sm"
                  className="p-0 h-auto"
                  onClick={() => setShowBcc(true)}
                >
                  Bcc
                </Button>
              )}
            </div>

            {showCc && (
              <div className="space-y-2">
                <label className="text-sm font-medium">Cc</label>
                <Input
                  placeholder="Enter CC email addresses"
                  value={cc}
                  onChange={(e) => setCc(e.target.value)}
                />
              </div>
            )}

            {showBcc && (
              <div className="space-y-2">
                <label className="text-sm font-medium">Bcc</label>
                <Input
                  placeholder="Enter BCC email addresses"
                  value={bcc}
                  onChange={(e) => setBcc(e.target.value)}
                />
              </div>
            )}

            <Separator />

            {/* Subject Field */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Subject</label>
              <Input
                placeholder="Enter subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              />
            </div>

            <Separator />

            {/* Body Field */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Message</label>
              <Textarea
                placeholder="Write your email..."
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="min-h-[300px] resize-none"
              />
            </div>

            {/* Attachments */}
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm">
                <Paperclip className="h-4 w-4 mr-2" />
                Attach Files
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
