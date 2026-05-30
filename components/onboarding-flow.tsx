'use client'

import { useStore, type Language } from '@/lib/store'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { 
  ChefHat,
  Languages,
  Building2,
  FileText,
  ArrowRight,
  Check
} from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/utils'

const languageOptions: { value: Language; label: string; nativeLabel: string }[] = [
  { value: 'en', label: 'English', nativeLabel: 'English' },
  { value: 'ta', label: 'Tamil', nativeLabel: 'தமிழ்' },
  { value: 'hi', label: 'Hindi', nativeLabel: 'हिंदी' },
  { value: 'ml', label: 'Malayalam', nativeLabel: 'മലയാളം' },
]

const steps = [
  { id: 1, title: 'Welcome', icon: ChefHat },
  { id: 2, title: 'Language', icon: Languages },
  { id: 3, title: 'Restaurant', icon: Building2 },
  { id: 4, title: 'GST', icon: FileText },
]

export function OnboardingFlow() {
  const setLanguage = useStore((state) => state.setLanguage)
  const setRestaurantInfo = useStore((state) => state.setRestaurantInfo)
  const completeOnboarding = useStore((state) => state.completeOnboarding)
  
  const [currentStep, setCurrentStep] = useState(1)
  const [selectedLanguage, setSelectedLanguage] = useState<Language>('en')
  const [restaurantName, setRestaurantName] = useState('')
  const [gstNumber, setGstNumber] = useState('')
  
  const handleNext = () => {
    if (currentStep === 2) {
      setLanguage(selectedLanguage)
    }
    if (currentStep < 4) {
      setCurrentStep(currentStep + 1)
    }
  }
  
  const handleComplete = () => {
    setRestaurantInfo(restaurantName, gstNumber)
    completeOnboarding()
  }
  
  const canProceed = () => {
    if (currentStep === 3 && !restaurantName.trim()) return false
    return true
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-border">
        <div className="flex items-center justify-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-lg">T</span>
          </div>
          <h1 className="text-xl font-bold">ThaliPOS</h1>
        </div>
      </div>
      
      {/* Progress Steps */}
      <div className="p-6">
        <div className="flex items-center justify-center gap-2 max-w-md mx-auto">
          {steps.map((step, index) => {
            const Icon = step.icon
            const isActive = step.id === currentStep
            const isComplete = step.id < currentStep
            
            return (
              <div key={step.id} className="flex items-center">
                <div
                  className={cn(
                    'w-10 h-10 rounded-full flex items-center justify-center transition-colors',
                    isComplete && 'bg-accent text-accent-foreground',
                    isActive && 'bg-primary text-primary-foreground',
                    !isComplete && !isActive && 'bg-muted text-muted-foreground'
                  )}
                >
                  {isComplete ? (
                    <Check className="w-5 h-5" />
                  ) : (
                    <Icon className="w-5 h-5" />
                  )}
                </div>
                {index < steps.length - 1 && (
                  <div
                    className={cn(
                      'w-8 h-1 mx-1 rounded-full transition-colors',
                      step.id < currentStep ? 'bg-accent' : 'bg-muted'
                    )}
                  />
                )}
              </div>
            )
          })}
        </div>
      </div>
      
      {/* Content */}
      <div className="flex-1 flex items-center justify-center p-6">
        <Card className="w-full max-w-md">
          <CardContent className="p-6">
            {/* Step 1: Welcome */}
            {currentStep === 1 && (
              <div className="text-center space-y-6">
                <div className="w-20 h-20 rounded-full bg-primary/10 mx-auto flex items-center justify-center">
                  <ChefHat className="w-10 h-10 text-primary" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold mb-2">Welcome to ThaliPOS</h2>
                  <p className="text-muted-foreground">
                    The simplest billing solution for Indian restaurants. 
                    Works offline, calculates GST automatically, and supports multiple languages.
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-4 pt-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">100%</div>
                    <div className="text-xs text-muted-foreground">Offline Ready</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">4</div>
                    <div className="text-xs text-muted-foreground">Languages</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">Auto</div>
                    <div className="text-xs text-muted-foreground">GST Calc</div>
                  </div>
                </div>
                <Button className="w-full" size="lg" onClick={handleNext}>
                  Get Started
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            )}
            
            {/* Step 2: Language */}
            {currentStep === 2 && (
              <div className="space-y-6">
                <div className="text-center">
                  <Languages className="w-12 h-12 text-primary mx-auto mb-4" />
                  <h2 className="text-xl font-bold mb-2">Choose Your Language</h2>
                  <p className="text-muted-foreground text-sm">
                    Select your preferred language for the interface
                  </p>
                </div>
                
                <div className="space-y-2">
                  {languageOptions.map((lang) => (
                    <button
                      key={lang.value}
                      onClick={() => setSelectedLanguage(lang.value)}
                      className={cn(
                        'w-full p-4 rounded-lg border text-left transition-colors',
                        selectedLanguage === lang.value
                          ? 'border-primary bg-primary/5'
                          : 'border-border hover:border-primary/50'
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium">{lang.nativeLabel}</div>
                          <div className="text-sm text-muted-foreground">{lang.label}</div>
                        </div>
                        {selectedLanguage === lang.value && (
                          <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
                            <Check className="w-4 h-4 text-primary-foreground" />
                          </div>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
                
                <Button className="w-full" size="lg" onClick={handleNext}>
                  Continue
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            )}
            
            {/* Step 3: Restaurant Info */}
            {currentStep === 3 && (
              <div className="space-y-6">
                <div className="text-center">
                  <Building2 className="w-12 h-12 text-primary mx-auto mb-4" />
                  <h2 className="text-xl font-bold mb-2">Restaurant Details</h2>
                  <p className="text-muted-foreground text-sm">
                    This will appear on your bills
                  </p>
                </div>
                
                <div className="space-y-4">
                  <div className="grid gap-2">
                    <Label htmlFor="name">Restaurant Name *</Label>
                    <Input
                      id="name"
                      value={restaurantName}
                      onChange={(e) => setRestaurantName(e.target.value)}
                      placeholder="e.g., Sri Krishna Cafe"
                    />
                  </div>
                </div>
                
                <Button 
                  className="w-full" 
                  size="lg" 
                  onClick={handleNext}
                  disabled={!canProceed()}
                >
                  Continue
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            )}
            
            {/* Step 4: GST */}
            {currentStep === 4 && (
              <div className="space-y-6">
                <div className="text-center">
                  <FileText className="w-12 h-12 text-primary mx-auto mb-4" />
                  <h2 className="text-xl font-bold mb-2">GST Registration</h2>
                  <p className="text-muted-foreground text-sm">
                    Optional - Add your GSTIN for compliant invoices
                  </p>
                </div>
                
                <div className="space-y-4">
                  <div className="grid gap-2">
                    <Label htmlFor="gst">GST Number (Optional)</Label>
                    <Input
                      id="gst"
                      value={gstNumber}
                      onChange={(e) => setGstNumber(e.target.value.toUpperCase())}
                      placeholder="e.g., 33AABCU9603R1ZM"
                      maxLength={15}
                    />
                    <p className="text-xs text-muted-foreground">
                      15-character GSTIN - you can add this later in Settings
                    </p>
                  </div>
                </div>
                
                <Button 
                  className="w-full" 
                  size="lg" 
                  onClick={handleComplete}
                >
                  Start Using ThaliPOS
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
                
                <button
                  onClick={handleComplete}
                  className="w-full text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  Skip for now
                </button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
