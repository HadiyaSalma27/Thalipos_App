'use client'

import { useState, useEffect } from 'react'
import { useStore, useTranslation, type CollectionType, type ExpenseCategory, collectionTypeLabels, expenseCategoryLabels } from '@/lib/store'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog'
import { 
  Moon,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  TrendingDown,
  Banknote
} from 'lucide-react'
import { cn } from '@/lib/utils'

export function ClosingScreen() {
  const t = useTranslation()
  const { 
    getTodayCollections, 
    getTodayExpenses, 
    openingCash, 
    setOpeningCash,
    createDailyClosing,
    dailyClosings 
  } = useStore()
  
  const [mounted, setMounted] = useState(false)
  
  useEffect(() => {
    setMounted(true)
  }, [])
  
  const todayCollections = getTodayCollections()
  const todayExpenses = getTodayExpenses()
  
  const [showClosingDialog, setShowClosingDialog] = useState(false)
  const [showOpeningDialog, setShowOpeningDialog] = useState(false)
  const [closingCash, setClosingCash] = useState('')
  const [notes, setNotes] = useState('')
  const [newOpeningCash, setNewOpeningCash] = useState(openingCash.toString())

  const today = new Date().toISOString().split('T')[0]
  const isTodayClosed = dailyClosings.some(dc => dc.date === today)

  // Calculate totals
  const totalCollections = todayCollections.reduce((sum, c) => sum + c.amount, 0)
  const totalExpenses = todayExpenses.reduce((sum, e) => sum + e.amount, 0)
  const profit = totalCollections - totalExpenses

  // Cash calculations
  const cashCollections = todayCollections
    .filter(c => c.type === 'cash')
    .reduce((sum, c) => sum + c.amount, 0)
  const cashExpenses = todayExpenses
    .filter(e => e.paymentMethod === 'cash')
    .reduce((sum, e) => sum + e.amount, 0)
  const expectedCash = openingCash + cashCollections - cashExpenses

  // Collection breakdown by type
  const collectionsByType: Record<CollectionType, number> = {
    cash: 0, upi: 0, card: 0, delivery: 0, other: 0
  }
  todayCollections.forEach(c => {
    collectionsByType[c.type] += c.amount
  })

  // Expense breakdown by category
  const expensesByCategory: Record<ExpenseCategory, number> = {
    salary: 0, rent: 0, purchases: 0, electricity: 0, water: 0,
    lpg: 0, waste: 0, cleaning: 0, repairs: 0, transport: 0, misc: 0
  }
  todayExpenses.forEach(e => {
    expensesByCategory[e.category] += e.amount
  })

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
    }).format(value)
  }

  const handleSetOpeningCash = () => {
    const amount = parseFloat(newOpeningCash) || 0
    setOpeningCash(amount)
    setShowOpeningDialog(false)
  }

  const handleCloseDay = () => {
    const closingAmount = parseFloat(closingCash) || 0
    
    createDailyClosing({
      date: today,
      openingCash,
      closingCash: closingAmount,
      totalCollections,
      totalExpenses,
      profit,
      collections: collectionsByType,
      expenses: expensesByCategory,
      notes: notes || undefined,
    })
    
    setClosingCash('')
    setNotes('')
    setShowClosingDialog(false)
  }

  const cashDifference = parseFloat(closingCash || '0') - expectedCash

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
            <h1 className="text-2xl font-bold text-foreground">{t('dailyClosing')}</h1>
            <p className="text-sm text-muted-foreground">
              {new Date().toLocaleDateString('en-IN', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </p>
          </div>
          {isTodayClosed ? (
            <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-green-500/10 text-green-600">
              <CheckCircle className="w-5 h-5" />
              <span className="font-medium">{t('dayClosed')}</span>
            </div>
          ) : (
            <Button onClick={() => setShowClosingDialog(true)} className="gap-2">
              <Moon className="w-4 h-4" />
              {t('closeDay')}
            </Button>
          )}
        </div>

        {/* Opening Cash */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-lg bg-amber-500/10">
                  <Banknote className="w-6 h-6 text-amber-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t('openingCash')}</p>
                  <p className="text-2xl font-bold">{formatCurrency(openingCash)}</p>
                </div>
              </div>
              <Button variant="outline" size="sm" onClick={() => setShowOpeningDialog(true)}>
                {t('edit')}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Summary Cards */}
        <div className="grid grid-cols-3 gap-4">
          <Card className="bg-green-500/10 border-green-200">
            <CardContent className="p-4 text-center">
              <TrendingUp className="w-5 h-5 text-green-600 mx-auto mb-1" />
              <p className="text-xs text-muted-foreground">{t('todayCollection')}</p>
              <p className="text-xl font-bold text-green-600">{formatCurrency(totalCollections)}</p>
            </CardContent>
          </Card>

          <Card className="bg-red-500/10 border-red-200">
            <CardContent className="p-4 text-center">
              <TrendingDown className="w-5 h-5 text-red-600 mx-auto mb-1" />
              <p className="text-xs text-muted-foreground">{t('todayExpenses')}</p>
              <p className="text-xl font-bold text-red-600">{formatCurrency(totalExpenses)}</p>
            </CardContent>
          </Card>

          <Card className={cn(
            "border",
            profit >= 0 ? "bg-blue-500/10 border-blue-200" : "bg-orange-500/10 border-orange-200"
          )}>
            <CardContent className="p-4 text-center">
              {profit >= 0 ? (
                <TrendingUp className="w-5 h-5 text-blue-600 mx-auto mb-1" />
              ) : (
                <TrendingDown className="w-5 h-5 text-orange-600 mx-auto mb-1" />
              )}
              <p className="text-xs text-muted-foreground">{t('todayProfit')}</p>
              <p className={cn("text-xl font-bold", profit >= 0 ? "text-blue-600" : "text-orange-600")}>
                {formatCurrency(profit)}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Expected Cash */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">{t('cashRemaining')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t('openingCash')}</span>
                <span>{formatCurrency(openingCash)}</span>
              </div>
              <div className="flex justify-between text-green-600">
                <span>+ Cash Collections</span>
                <span>{formatCurrency(cashCollections)}</span>
              </div>
              <div className="flex justify-between text-red-600">
                <span>- Cash Expenses</span>
                <span>{formatCurrency(cashExpenses)}</span>
              </div>
              <div className="flex justify-between font-bold pt-2 border-t">
                <span>Expected Cash</span>
                <span>{formatCurrency(expectedCash)}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Collection Breakdown */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Collection Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {(Object.entries(collectionsByType) as [CollectionType, number][])
                .filter(([, amount]) => amount > 0)
                .map(([type, amount]) => (
                  <div key={type} className="flex justify-between text-sm">
                    <span className="capitalize">{t(collectionTypeLabels[type])}</span>
                    <span className="font-medium">{formatCurrency(amount)}</span>
                  </div>
                ))}
              {totalCollections === 0 && (
                <p className="text-sm text-muted-foreground text-center py-2">No collections</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Expense Breakdown */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">{t('expenseBreakdown')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {(Object.entries(expensesByCategory) as [ExpenseCategory, number][])
                .filter(([, amount]) => amount > 0)
                .map(([cat, amount]) => (
                  <div key={cat} className="flex justify-between text-sm">
                    <span>{t(expenseCategoryLabels[cat])}</span>
                    <span className="font-medium">{formatCurrency(amount)}</span>
                  </div>
                ))}
              {totalExpenses === 0 && (
                <p className="text-sm text-muted-foreground text-center py-2">No expenses</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Opening Cash Dialog */}
      <Dialog open={showOpeningDialog} onOpenChange={setShowOpeningDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('openingCash')}</DialogTitle>
            <DialogDescription>Set the cash you started the day with</DialogDescription>
          </DialogHeader>
          
          <div className="py-4">
            <Label htmlFor="opening-cash">{t('amount')}</Label>
            <Input
              id="opening-cash"
              type="number"
              value={newOpeningCash}
              onChange={(e) => setNewOpeningCash(e.target.value)}
              className="text-2xl h-14 mt-2"
            />
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowOpeningDialog(false)}>
              {t('cancel')}
            </Button>
            <Button onClick={handleSetOpeningCash}>
              {t('save')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Close Day Dialog */}
      <Dialog open={showClosingDialog} onOpenChange={setShowClosingDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('closeDay')}</DialogTitle>
            <DialogDescription>Count your cash and close the day</DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="closing-cash">{t('closingCash')}</Label>
              <Input
                id="closing-cash"
                type="number"
                placeholder="Count your cash..."
                value={closingCash}
                onChange={(e) => setClosingCash(e.target.value)}
                className="text-2xl h-14 mt-2"
              />
            </div>

            {closingCash && (
              <div className={cn(
                "p-3 rounded-lg flex items-center gap-2",
                Math.abs(cashDifference) < 1 
                  ? "bg-green-500/10 text-green-600" 
                  : "bg-orange-500/10 text-orange-600"
              )}>
                {Math.abs(cashDifference) < 1 ? (
                  <CheckCircle className="w-5 h-5" />
                ) : (
                  <AlertCircle className="w-5 h-5" />
                )}
                <div>
                  <p className="text-sm font-medium">
                    {Math.abs(cashDifference) < 1 
                      ? "Cash matches expected!"
                      : cashDifference > 0 
                        ? `Excess: ${formatCurrency(cashDifference)}`
                        : `Short: ${formatCurrency(Math.abs(cashDifference))}`
                    }
                  </p>
                  <p className="text-xs opacity-80">Expected: {formatCurrency(expectedCash)}</p>
                </div>
              </div>
            )}

            <div>
              <Label htmlFor="closing-notes">{t('notes')} (optional)</Label>
              <Textarea
                id="closing-notes"
                placeholder="Any notes for today..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="mt-2"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowClosingDialog(false)}>
              {t('cancel')}
            </Button>
            <Button onClick={handleCloseDay} disabled={!closingCash}>
              {t('closeDay')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
