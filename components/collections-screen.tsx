'use client'

import { useState, useEffect } from 'react'
import { useStore, useTranslation, type CollectionType, collectionTypeLabels } from '@/lib/store'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { 
  Banknote, 
  CreditCard, 
  Smartphone,
  Truck,
  Plus,
  Trash2,
  Wallet
} from 'lucide-react'
import { cn } from '@/lib/utils'

const collectionIcons: Record<CollectionType, React.ElementType> = {
  cash: Banknote,
  upi: Smartphone,
  card: CreditCard,
  delivery: Truck,
  other: Wallet,
}

const collectionColors: Record<CollectionType, string> = {
  cash: 'bg-green-500/10 text-green-600 border-green-200',
  upi: 'bg-purple-500/10 text-purple-600 border-purple-200',
  card: 'bg-blue-500/10 text-blue-600 border-blue-200',
  delivery: 'bg-orange-500/10 text-orange-600 border-orange-200',
  other: 'bg-gray-500/10 text-gray-600 border-gray-200',
}

export function CollectionsScreen() {
  const t = useTranslation()
  const { 
    getCurrentDayCollections, 
    addCollection, 
    deleteCollection,
    currentBusinessDay,
    getOrCreateCurrentBusinessDay 
  } = useStore()
  
  const [mounted, setMounted] = useState(false)
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [selectedType, setSelectedType] = useState<CollectionType>('cash')
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  
  useEffect(() => {
    setMounted(true)
    getOrCreateCurrentBusinessDay()
  }, [getOrCreateCurrentBusinessDay])
  
  const todayCollections = getCurrentDayCollections()
  const isDayOpen = currentBusinessDay?.status === 'open'

  const collectionTypes: CollectionType[] = ['cash', 'upi', 'card', 'delivery', 'other']

  // Calculate totals by type
  const totalsByType = collectionTypes.reduce((acc, type) => {
    acc[type] = todayCollections
      .filter(c => c.type === type)
      .reduce((sum, c) => sum + c.amount, 0)
    return acc
  }, {} as Record<CollectionType, number>)

  const grandTotal = Object.values(totalsByType).reduce((sum, val) => sum + val, 0)

  const handleAddCollection = () => {
    if (!amount || parseFloat(amount) <= 0) return
    
    addCollection({
      type: selectedType,
      amount: parseFloat(amount),
      description: description || undefined,
    })
    
    setAmount('')
    setDescription('')
    setShowAddDialog(false)
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
    }).format(value)
  }

  if (!mounted) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-auto">
      <div className="p-4 md:p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">{t('collections')}</h1>
            <p className="text-sm text-muted-foreground">{t('todayCollection')}</p>
          </div>
          <Button onClick={() => setShowAddDialog(true)} className="gap-2" disabled={!isDayOpen}>
            <Plus className="w-4 h-4" />
            {t('add')}
          </Button>
        </div>

        {/* Total Card */}
        <Card className="bg-primary text-primary-foreground">
          <CardContent className="p-6">
            <p className="text-sm opacity-90">{t('todayCollection')}</p>
            <p className="text-4xl font-bold mt-1">{formatCurrency(grandTotal)}</p>
          </CardContent>
        </Card>

        {/* Collection Type Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {collectionTypes.map((type) => {
            const Icon = collectionIcons[type]
            return (
              <Card key={type} className={cn('border', collectionColors[type])}>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Icon className="w-4 h-4" />
                    <span className="text-sm font-medium capitalize">{t(collectionTypeLabels[type])}</span>
                  </div>
                  <p className="text-xl font-bold">{formatCurrency(totalsByType[type])}</p>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {/* Today's Transactions */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{"Today's Transactions"}</CardTitle>
          </CardHeader>
          <CardContent>
            {todayCollections.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Wallet className="w-12 h-12 mx-auto mb-2 opacity-30" />
                <p>No collections today</p>
              </div>
            ) : (
              <div className="space-y-2">
                {todayCollections.map((collection) => {
                  const Icon = collectionIcons[collection.type]
                  return (
                    <div 
                      key={collection.id} 
                      className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                    >
                      <div className="flex items-center gap-3">
                        <div className={cn('p-2 rounded-lg', collectionColors[collection.type])}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="font-medium capitalize">{t(collectionTypeLabels[collection.type])}</p>
                          {collection.description && (
                            <p className="text-xs text-muted-foreground">{collection.description}</p>
                          )}
                          <p className="text-xs text-muted-foreground">
                            {new Date(collection.createdAt).toLocaleTimeString('en-IN', { 
                              hour: '2-digit', 
                              minute: '2-digit' 
                            })}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-semibold">{formatCurrency(collection.amount)}</span>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8 text-destructive"
                          onClick={() => deleteCollection(collection.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Add Collection Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('addCollection')}</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            {/* Collection Type Selection */}
            <div className="space-y-2">
              <Label>{t('collectionType')}</Label>
              <div className="grid grid-cols-5 gap-2">
                {collectionTypes.map((type) => {
                  const Icon = collectionIcons[type]
                  return (
                    <button
                      key={type}
                      onClick={() => setSelectedType(type)}
                      className={cn(
                        'flex flex-col items-center gap-1 p-3 rounded-lg border-2 transition-colors',
                        selectedType === type 
                          ? 'border-primary bg-primary/10' 
                          : 'border-border hover:border-primary/50'
                      )}
                    >
                      <Icon className="w-5 h-5" />
                      <span className="text-xs capitalize">{t(collectionTypeLabels[type])}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Amount */}
            <div className="space-y-2">
              <Label htmlFor="amount">{t('amount')}</Label>
              <Input
                id="amount"
                type="number"
                placeholder="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="text-2xl h-14"
              />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">{t('description')} (optional)</Label>
              <Input
                id="description"
                placeholder="Enter description..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddDialog(false)}>
              {t('cancel')}
            </Button>
            <Button onClick={handleAddCollection} disabled={!amount || parseFloat(amount) <= 0}>
              {t('save')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
