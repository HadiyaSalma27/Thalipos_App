'use client'

import { useState, useEffect } from 'react'
import { useStore, useTranslation, type CollectionType, type ExpenseCategory, collectionTypeLabels, expenseCategoryLabels } from '@/lib/store'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { 
  TrendingUp, 
  TrendingDown, 
  Wallet,
  Banknote,
  ArrowUpRight,
  ArrowDownRight,
  Receipt
} from 'lucide-react'
import { cn } from '@/lib/utils'

export function DashboardScreen() {
  const t = useTranslation()
  const { 
    getCurrentDayCollections, 
    getCurrentDayExpenses, 
    getCurrentDayBills, 
    currentBusinessDay,
    getOrCreateCurrentBusinessDay 
  } = useStore()
  
  const [mounted, setMounted] = useState(false)
  
  useEffect(() => {
    setMounted(true)
    getOrCreateCurrentBusinessDay()
  }, [getOrCreateCurrentBusinessDay])
  
  const todayCollections = getCurrentDayCollections()
  const todayExpenses = getCurrentDayExpenses()
  const todayBills = getCurrentDayBills()
  const openingCash = currentBusinessDay?.openingCash ?? 0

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
  const cashRemaining = openingCash + cashCollections - cashExpenses

  // Collection breakdown
  const collectionsByType = (['cash', 'upi', 'card', 'delivery', 'other'] as CollectionType[]).map(type => ({
    type,
    amount: todayCollections.filter(c => c.type === type).reduce((sum, c) => sum + c.amount, 0),
    label: collectionTypeLabels[type],
  })).filter(c => c.amount > 0)

  // Expense breakdown
  const expensesByCategory = (['salary', 'rent', 'purchases', 'electricity', 'water', 'lpg', 'waste', 'cleaning', 'repairs', 'transport', 'misc'] as ExpenseCategory[]).map(cat => ({
    category: cat,
    amount: todayExpenses.filter(e => e.category === cat).reduce((sum, e) => sum + e.amount, 0),
    label: expenseCategoryLabels[cat],
  })).filter(e => e.amount > 0)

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
        <div>
          <h1 className="text-2xl font-bold text-foreground">{t('dashboard')}</h1>
          <p className="text-sm text-muted-foreground">
            {new Date().toLocaleDateString('en-IN', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </p>
        </div>

        {/* Main Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {/* Today's Collection */}
          <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <TrendingUp className="w-5 h-5 opacity-80" />
                <ArrowUpRight className="w-4 h-4 opacity-60" />
              </div>
              <p className="text-xs opacity-80">{t('todayCollection')}</p>
              <p className="text-2xl font-bold">{formatCurrency(totalCollections)}</p>
            </CardContent>
          </Card>

          {/* Today's Expenses */}
          <Card className="bg-gradient-to-br from-red-500 to-red-600 text-white">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <TrendingDown className="w-5 h-5 opacity-80" />
                <ArrowDownRight className="w-4 h-4 opacity-60" />
              </div>
              <p className="text-xs opacity-80">{t('todayExpenses')}</p>
              <p className="text-2xl font-bold">{formatCurrency(totalExpenses)}</p>
            </CardContent>
          </Card>

          {/* Today's Profit */}
          <Card className={cn(
            "text-white",
            profit >= 0 
              ? "bg-gradient-to-br from-blue-500 to-blue-600" 
              : "bg-gradient-to-br from-orange-500 to-orange-600"
          )}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <Wallet className="w-5 h-5 opacity-80" />
                {profit >= 0 ? <TrendingUp className="w-4 h-4 opacity-60" /> : <TrendingDown className="w-4 h-4 opacity-60" />}
              </div>
              <p className="text-xs opacity-80">{t('todayProfit')}</p>
              <p className="text-2xl font-bold">{formatCurrency(profit)}</p>
            </CardContent>
          </Card>

          {/* Cash Remaining */}
          <Card className="bg-gradient-to-br from-amber-500 to-amber-600 text-white">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <Banknote className="w-5 h-5 opacity-80" />
                <span className="text-xs opacity-60">Cash</span>
              </div>
              <p className="text-xs opacity-80">{t('cashRemaining')}</p>
              <p className="text-2xl font-bold">{formatCurrency(cashRemaining)}</p>
            </CardContent>
          </Card>
        </div>

        {/* Bills Today */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-primary/10">
                <Receipt className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{t('billsToday')}</p>
                <p className="text-2xl font-bold">{todayBills.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Breakdowns */}
        <div className="grid md:grid-cols-2 gap-4">
          {/* Collection Breakdown */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">{t('todayCollection')}</CardTitle>
            </CardHeader>
            <CardContent>
              {collectionsByType.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">No collections yet</p>
              ) : (
                <div className="space-y-3">
                  {collectionsByType.map(({ type, amount, label }) => (
                    <div key={type} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-green-500" />
                        <span className="text-sm capitalize">{t(label)}</span>
                      </div>
                      <span className="font-medium">{formatCurrency(amount)}</span>
                    </div>
                  ))}
                  <div className="pt-2 border-t flex items-center justify-between font-semibold">
                    <span>{t('total')}</span>
                    <span className="text-green-600">{formatCurrency(totalCollections)}</span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Expense Breakdown */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">{t('expenseBreakdown')}</CardTitle>
            </CardHeader>
            <CardContent>
              {expensesByCategory.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">No expenses yet</p>
              ) : (
                <div className="space-y-3">
                  {expensesByCategory.map(({ category, amount, label }) => (
                    <div key={category} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-red-500" />
                        <span className="text-sm">{t(label)}</span>
                      </div>
                      <span className="font-medium">{formatCurrency(amount)}</span>
                    </div>
                  ))}
                  <div className="pt-2 border-t flex items-center justify-between font-semibold">
                    <span>{t('total')}</span>
                    <span className="text-red-600">{formatCurrency(totalExpenses)}</span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
