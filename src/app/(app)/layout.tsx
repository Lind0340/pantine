import { SideNav, BottomNav } from '@/components/shared/Navigation'

export const dynamic = 'force-dynamic'

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-ivory">
      <SideNav />
      <main className="flex-1 min-w-0 pb-20 md:pb-0 overflow-x-hidden">
        <div className="max-w-6xl mx-auto px-6 md:px-12 lg:px-16 py-12 md:py-16">
          {children}
        </div>
      </main>
      <BottomNav />
    </div>
  )
}
