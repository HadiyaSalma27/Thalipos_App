'use client'

import { useStore, useTranslation } from '@/lib/store'
import { 
  LayoutDashboard, 
  Receipt, 
  Package, 
  Wallet,
  MinusCircle,
  Moon,
  Settings,
  Wifi,
  WifiOff
} from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { useEffect, useState } from 'react'

const navItems = [
  { href: '/pos', icon: Receipt, labelKey: 'billing' },
  { href: '/dashboard', icon: LayoutDashboard, labelKey: 'dashboard' },
  { href: '/collections', icon: Wallet, labelKey: 'collections' },
  { href: '/expenses', icon: MinusCircle, labelKey: 'expenses' },
  { href: '/inventory', icon: Package, labelKey: 'inventory' },
  { href: '/closing', icon: Moon, labelKey: 'closing' },
  { href: '/settings', icon: Settings, labelKey: 'settings' },
]

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const t = useTranslation()
  const restaurantName = useStore((state) => state.restaurantName)
  const [isOnline, setIsOnline] = useState(true)

  useEffect(() => {
    setIsOnline(navigator.onLine)
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)
    
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex w-20 lg:w-64 flex-col bg-sidebar border-r border-sidebar-border">
        <div className="p-4 border-b border-sidebar-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-sidebar-primary flex items-center justify-center">
              <span className="text-sidebar-primary-foreground font-bold text-lg">T</span>
            </div>
            <div className="hidden lg:block">
              <h1 className="font-semibold text-sidebar-foreground text-sm">ThaliPOS</h1>
              <p className="text-xs text-sidebar-foreground/70 truncate max-w-32">{restaurantName || 'Restaurant'}</p>
            </div>
          </div>
        </div>
        
        <nav className="flex-1 p-2 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href || (item.href !== '/' && pathname?.startsWith(item.href))
            
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-3 py-3 rounded-lg mb-1 transition-colors',
                  isActive 
                    ? 'bg-sidebar-primary text-sidebar-primary-foreground' 
                    : 'text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                )}
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span className="hidden lg:block text-sm font-medium">{t(item.labelKey)}</span>
              </Link>
            )
          })}
        </nav>
        
        <div className="p-4 border-t border-sidebar-border">
          <div className={cn(
            'flex items-center gap-2 px-3 py-2 rounded-lg text-sm',
            isOnline ? 'bg-accent/20 text-accent' : 'bg-destructive/20 text-destructive'
          )}>
            {isOnline ? <Wifi className="w-4 h-4" /> : <WifiOff className="w-4 h-4" />}
            <span className="hidden lg:block">{isOnline ? t('online') : t('offline')}</span>
          </div>
        </div>
      </aside>
      
      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden pb-16 md:pb-0">
        {children}
      </main>
      
      {/* Bottom Nav - Mobile */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-card border-t border-border z-50">
        <div className="flex justify-around py-2 px-1">
          {navItems.slice(0, 6).map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href || (item.href !== '/' && pathname?.startsWith(item.href))
            
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-lg transition-colors min-w-0',
                  isActive ? 'text-primary' : 'text-muted-foreground'
                )}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] truncate max-w-12">{t(item.labelKey)}</span>
              </Link>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
