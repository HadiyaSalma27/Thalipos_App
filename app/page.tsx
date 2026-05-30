'use client'

import { useStore } from '@/lib/store'
import { OnboardingFlow } from '@/components/onboarding-flow'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

export default function Home() {
  const isOnboarded = useStore((state) => state.isOnboarded)
  const router = useRouter()
  const [isHydrated, setIsHydrated] = useState(false)

  useEffect(() => {
    setIsHydrated(true)
  }, [])

  useEffect(() => {
    if (isHydrated && isOnboarded) {
      router.push('/pos')
    }
  }, [isHydrated, isOnboarded, router])

  // Show nothing while hydrating to avoid flash
  if (!isHydrated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center animate-pulse">
          <span className="text-primary-foreground font-bold text-lg">T</span>
        </div>
      </div>
    )
  }

  if (isOnboarded) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center animate-pulse">
          <span className="text-primary-foreground font-bold text-lg">T</span>
        </div>
      </div>
    )
  }

  return <OnboardingFlow />
}
