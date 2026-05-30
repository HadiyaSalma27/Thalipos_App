'use client'

import { useStore, useTranslation, type Language } from '@/lib/store'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { 
  Languages,
  Building2,
  FileText,
  Trash2,
  Download,
  Upload
} from 'lucide-react'
import { useState } from 'react'

const languageOptions: { value: Language; label: string; nativeLabel: string }[] = [
  { value: 'en', label: 'English', nativeLabel: 'English' },
  { value: 'ta', label: 'Tamil', nativeLabel: 'தமிழ்' },
  { value: 'hi', label: 'Hindi', nativeLabel: 'हिंदी' },
  { value: 'ml', label: 'Malayalam', nativeLabel: 'മലയാളം' },
]

export function SettingsScreen() {
  const t = useTranslation()
  const language = useStore((state) => state.language)
  const setLanguage = useStore((state) => state.setLanguage)
  const restaurantName = useStore((state) => state.restaurantName)
  const gstNumber = useStore((state) => state.gstNumber)
  const setRestaurantInfo = useStore((state) => state.setRestaurantInfo)
  
  const [localName, setLocalName] = useState(restaurantName)
  const [localGST, setLocalGST] = useState(gstNumber)
  const [saved, setSaved] = useState(false)
  
  const handleSaveRestaurantInfo = () => {
    setRestaurantInfo(localName, localGST)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }
  
  const handleClearData = () => {
    if (confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
      localStorage.removeItem('thalipos-storage')
      window.location.reload()
    }
  }
  
  const handleExportData = () => {
    const data = localStorage.getItem('thalipos-storage')
    if (data) {
      const blob = new Blob([data], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `thalipos-backup-${new Date().toISOString().split('T')[0]}.json`
      a.click()
      URL.revokeObjectURL(url)
    }
  }
  
  const handleImportData = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json'
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (file) {
        const reader = new FileReader()
        reader.onload = (e) => {
          try {
            const data = e.target?.result as string
            JSON.parse(data) // Validate JSON
            localStorage.setItem('thalipos-storage', data)
            window.location.reload()
          } catch {
            alert('Invalid backup file')
          }
        }
        reader.readAsText(file)
      }
    }
    input.click()
  }

  return (
    <div className="flex-1 p-4 md:p-6 pb-24 md:pb-6 overflow-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">{t('settings')}</h1>
        <p className="text-muted-foreground text-sm">Manage your restaurant settings</p>
      </div>
      
      <div className="max-w-2xl space-y-6">
        {/* Language Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Languages className="w-5 h-5" />
              {t('language')}
            </CardTitle>
            <CardDescription>
              Choose your preferred language for the interface
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Select value={language} onValueChange={(value) => setLanguage(value as Language)}>
              <SelectTrigger className="w-full sm:w-64">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {languageOptions.map((lang) => (
                  <SelectItem key={lang.value} value={lang.value}>
                    <span className="flex items-center gap-2">
                      <span>{lang.nativeLabel}</span>
                      <span className="text-muted-foreground">({lang.label})</span>
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>
        
        {/* Restaurant Info */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Building2 className="w-5 h-5" />
              Restaurant Information
            </CardTitle>
            <CardDescription>
              This information will appear on your bills
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="name">{t('restaurantName')}</Label>
              <Input
                id="name"
                value={localName}
                onChange={(e) => setLocalName(e.target.value)}
                placeholder="e.g., Sri Krishna Cafe"
              />
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="gst">{t('gstNumber')}</Label>
              <Input
                id="gst"
                value={localGST}
                onChange={(e) => setLocalGST(e.target.value.toUpperCase())}
                placeholder="e.g., 33AABCU9603R1ZM"
                maxLength={15}
              />
              <p className="text-xs text-muted-foreground">
                15-character GST Identification Number
              </p>
            </div>
            
            <Button onClick={handleSaveRestaurantInfo}>
              {saved ? 'Saved!' : t('save')}
            </Button>
          </CardContent>
        </Card>
        
        {/* Data Management */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <FileText className="w-5 h-5" />
              Data Management
            </CardTitle>
            <CardDescription>
              Backup or restore your ThaliPOS data
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-3">
              <Button variant="outline" onClick={handleExportData}>
                <Download className="w-4 h-4 mr-2" />
                Export Backup
              </Button>
              
              <Button variant="outline" onClick={handleImportData}>
                <Upload className="w-4 h-4 mr-2" />
                Import Backup
              </Button>
            </div>
            
            <div className="pt-4 border-t border-border">
              <Button variant="destructive" onClick={handleClearData}>
                <Trash2 className="w-4 h-4 mr-2" />
                Clear All Data
              </Button>
              <p className="text-xs text-muted-foreground mt-2">
                This will permanently delete all bills, inventory, and settings.
              </p>
            </div>
          </CardContent>
        </Card>
        
        {/* App Info */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold">ThaliPOS</h3>
                <p className="text-sm text-muted-foreground">Version 1.0.0</p>
              </div>
              <div className="text-right text-sm text-muted-foreground">
                <p>Offline-first POS</p>
                <p>Made for Indian Restaurants</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
