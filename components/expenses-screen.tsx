'use client'

import { useState, useEffect } from 'react'
import { useStore, useTranslation, type ExpenseCategory, expenseCategoryLabels } from '@/lib/store'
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
  Users, 
  Home,
  ShoppingCart,
  Zap,
  Droplets,
  Flame,
  Trash,
  Sparkles,
  Wrench,
  Car,
  MoreHorizontal,
  Plus,
  Trash2,
  MinusCircle,
  Banknote,
  CreditCard,
  Smartphone
} from 'lucide-react'
import { cn } from '@/lib/utils'

const expenseIcons: Record<ExpenseCategory, React.ElementType> = {
  salary: Users,
  rent: Home,
  purchases: ShoppingCart,
  electricity: Zap,
  water: Droplets,
  lpg: Flame,
  waste: Trash,
  cleaning: Sparkles,
  repairs: Wrench,
  transport: Car,
  misc: MoreHorizontal,
}

const expenseColors: Record<ExpenseCategory, string> = {
  salary: 'bg-blue-500/10 text-blue-600',
  rent: 'bg-purple-500/10 text-purple-600',
  purchases: 'bg-green-500/10 text-green-600',
  electricity: 'bg-yellow-500/10 text-yellow-600',
  water: 'bg-cyan-500/10 text-cyan-600',
  lpg: 'bg-orange-500/10 text-orange-600',
  waste: 'bg-gray-500/10 text-gray-600',
  cleaning: 'bg-pink-500/10 text-pink-600',
  repairs: 'bg-red-500/10 text-red-600',
  transport: 'bg-indigo-500/10 text-indigo-600',
  misc: 'bg-slate-500/10 text-slate-600',
}

export function ExpensesScreen() {
  const t = useTranslation()
  const { 
    getCurrentDayExpenses, 
    addExpense, 
    deleteExpense,
    currentBusinessDay,
    getOrCreateCurrentBusinessDay 
  } = useStore()
  
  const [mounted, setMounted] = useState(false)
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<ExpenseCategory>('purchases')
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'upi' | 'card'>('cash')
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  
  useEffect(() => {
    setMounted(true)
    getOrCreateCurrentBusinessDay()
  }, [getOrCreateCurrentBusinessDay])
  
  const todayExpenses = getCurrentDayExpenses()
  const isDayOpen = currentBusinessDay?.status === 'open'

  const expenseCategories: ExpenseCategory[] = [
    'salary', 'rent', 'purchases', 'electricity', 'water', 
    'lpg', 'waste', 'cleaning', 'repairs', 'transport', 'misc'
  ]

  // Calculate totals by category
  const totalsByCategory = expenseCategories.reduce((acc, cat) => {
    acc[cat] = todayExpenses
      .filter(e => e.category === cat)
      .reduce((sum, e) => sum + e.amount, 0)
    return acc
  }, {} as Record<ExpenseCategory, number>)

  const grandTotal = Object.values(totalsByCategory).reduce((sum, val) => sum + val, 0)

  const handleAddExpense = () => {
    if (!amount || parseFloat(amount) <= 0) return
    
    addExpense({
      category: selectedCategory,
      amount: parseFloat(amount),
      description: description || undefined,
      paymentMethod,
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
            <h1 className="text-2xl font-bold text-foreground">{t('expenses')}</h1>
            <p className="text-sm text-muted-foreground">{t('todayExpenses')}</p>
          </div>
          <Button onClick={() => setShowAddDialog(true)} className="gap-2" disabled={!isDayOpen}>
            <Plus className="w-4 h-4" />
            {t('add')}
          </Button>
        </div>

        {/* Total Card */}
        <Card className="bg-destructive text-destructive-foreground">
          <CardContent className="p-6">
            <p className="text-sm opacity-90">{t('todayExpenses')}</p>
            <p className="text-4xl font-bold mt-1">{formatCurrency(grandTotal)}</p>
          </CardContent>
        </Card>

        {/* Expense Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{t('expenseBreakdown')}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {expenseCategories.map((cat) => {
                const Icon = expenseIcons[cat]
                const total = totalsByCategory[cat]
                if (total === 0) return null
                return (
                  <div key={cat} className={cn('p-3 rounded-lg', expenseColors[cat])}>
                    <div className="flex items-center gap-2 mb-1">
                      <Icon className="w-4 h-4" />
                      <span className="text-sm font-medium">{t(expenseCategoryLabels[cat])}</span>
                    </div>
                    <p className="text-lg font-bold">{formatCurrency(total)}</p>
                  </div>
                )
              })}
            </div>
            {grandTotal === 0 && (
              <div className="text-center py-4 text-muted-foreground">
                No expenses recorded today
              </div>
            )}
          </CardContent>
        </Card>

        {/* Today's Transactions */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">{"Today's Expenses"}</CardTitle>
          </CardHeader>
          <CardContent>
            {todayExpenses.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <MinusCircle className="w-12 h-12 mx-auto mb-2 opacity-30" />
                <p>No expenses today</p>
              </div>
            ) : (
              <div className="space-y-2">
                {todayExpenses.map((expense) => {
                  const Icon = expenseIcons[expense.category]
                  return (
                    <div 
                      key={expense.id} 
                      className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                    >
                      <div className="flex items-center gap-3">
                        <div className={cn('p-2 rounded-lg', expenseColors[expense.category])}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="font-medium">{t(expenseCategoryLabels[expense.category])}</p>
                          {expense.description && (
                            <p className="text-xs text-muted-foreground">{expense.description}</p>
                          )}
                          <p className="text-xs text-muted-foreground">
                            {expense.paymentMethod.toUpperCase()} - {new Date(expense.createdAt).toLocaleTimeString('en-IN', { 
                              hour: '2-digit', 
                              minute: '2-digit' 
                            })}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-semibold text-destructive">{formatCurrency(expense.amount)}</span>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8 text-destructive"
                          onClick={() => deleteExpense(expense.id)}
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

      {/* Add Expense Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{t('addExpense')}</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            {/* Category Selection */}
            <div className="space-y-2">
              <Label>{t('expenseCategory')}</Label>
              <div className="grid grid-cols-4 gap-2 max-h-48 overflow-y-auto">
                {expenseCategories.map((cat) => {
                  const Icon = expenseIcons[cat]
                  return (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={cn(
                        'flex flex-col items-center gap-1 p-2 rounded-lg border-2 transition-colors',
                        selectedCategory === cat 
                          ? 'border-primary bg-primary/10' 
                          : 'border-border hover:border-primary/50'
                      )}
                    >
                      <Icon className="w-4 h-4" />
                      <span className="text-[10px] leading-tight text-center">{t(expenseCategoryLabels[cat])}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Amount */}
            <div className="space-y-2">
              <Label htmlFor="expense-amount">{t('amount')}</Label>
              <Input
                id="expense-amount"
                type="number"
                placeholder="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="text-2xl h-14"
              />
            </div>

            {/* Payment Method */}
            <div className="space-y-2">
              <Label>{t('paymentMethod')}</Label>
              <div className="flex gap-2">
                {[
                  { value: 'cash', icon: Banknote, label: t('cash') },
                  { value: 'upi', icon: Smartphone, label: t('upi') },
                  { value: 'card', icon: CreditCard, label: t('card') },
                ].map(({ value, icon: Icon, label }) => (
                  <button
                    key={value}
                    onClick={() => setPaymentMethod(value as 'cash' | 'upi' | 'card')}
                    className={cn(
                      'flex-1 flex items-center justify-center gap-2 p-3 rounded-lg border-2 transition-colors',
                      paymentMethod === value 
                        ? 'border-primary bg-primary/10' 
                        : 'border-border hover:border-primary/50'
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-sm">{label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="expense-description">{t('description')} (optional)</Label>
              <Input
                id="expense-description"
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
            <Button onClick={handleAddExpense} disabled={!amount || parseFloat(amount) <= 0}>
              {t('save')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
