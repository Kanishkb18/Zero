import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { MailSidebar } from '@/components/mail/mail-sidebar';
import { TRPCProvider } from '@/components/providers/trpc-provider';

export default async function MailLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect('/auth/login');
  }

  return (
    <TRPCProvider>
      <div className="flex h-screen bg-background">
        <MailSidebar />
        <main className="flex-1 overflow-hidden">
          {children}
        </main>
      </div>
    </TRPCProvider>
  );
}
