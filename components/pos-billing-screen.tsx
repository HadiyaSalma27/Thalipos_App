'use client'

import { useStore, useTranslation } from '@/lib/store'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { 
  Search, 
  Plus, 
  Minus, 
  Trash2, 
  Banknote, 
  CreditCard, 
  Smartphone,
  X,
  Split,
  Receipt,
  AlertCircle,
  Clock
} from 'lucide-react'
import { useState, useMemo, useEffect } from 'react'
import { cn } from '@/lib/utils'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'

const categories = ['All', 'South Indian', 'North Indian', 'Beverages', 'Snacks', 'Meals']

export function POSBillingScreen() {
  const t = useTranslation()
  const language = useStore((state) => state.language)
  const menuItems = useStore((state) => state.menuItems)
  const cart = useStore((state) => state.cart)
  const addToCart = useStore((state) => state.addToCart)
  const removeFromCart = useStore((state) => state.removeFromCart)
  const updateCartQuantity = useStore((state) => state.updateCartQuantity)
  const clearCart = useStore((state) => state.clearCart)
  const createBill = useStore((state) => state.createBill)
  const completeBill = useStore((state) => state.completeBill)
  const currentBusinessDay = useStore((state) => state.currentBusinessDay)
  const getOrCreateCurrentBusinessDay = useStore((state) => state.getOrCreateCurrentBusinessDay)
  const openBusinessDay = useStore((state) => state.openBusinessDay)
  
  const [mounted, setMounted] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [showSplitModal, setShowSplitModal] = useState(false)
  const [showOpenDayModal, setShowOpenDayModal] = useState(false)
  const [openingCash, setOpeningCash] = useState('')
  const [splitPayments, setSplitPayments] = useState<{cash: number; card: number; upi: number}>({
    cash: 0, card: 0, upi: 0
  })
  
  useEffect(() => {
    setMounted(true)
  }, [])
  
  // Initialize business day on mount
  useEffect(() => {
    if (mounted && !currentBusinessDay) {
      // Check if we need to open a new day
      getOrCreateCurrentBusinessDay()
    }
  }, [mounted, currentBusinessDay, getOrCreateCurrentBusinessDay])
  
  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.nameTranslations[language].toLowerCase().includes(searchQuery.toLowerCase())
      const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory
      return matchesSearch && matchesCategory
    })
  }, [menuItems, searchQuery, selectedCategory, language])
  
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const gst = cart.reduce((sum, item) => sum + (item.price * item.quantity * item.gstRate) / 100, 0)
  const total = subtotal + gst
  
  const handlePayment = (method: 'cash' | 'card' | 'upi') => {
    const bill = createBill()
    completeBill(bill.id, [{ method, amount: total }])
    setShowPaymentModal(false)
  }
  
  const handleSplitPayment = () => {
    const totalSplit = splitPayments.cash + splitPayments.card + splitPayments.upi
    if (Math.abs(totalSplit - total) > 0.01) {
      alert('Split amounts must equal total')
      return
    }
    
    const bill = createBill()
    const payments = []
    if (splitPayments.cash > 0) payments.push({ method: 'cash' as const, amount: splitPayments.cash })
    if (splitPayments.card > 0) payments.push({ method: 'card' as const, amount: splitPayments.card })
    if (splitPayments.upi > 0) payments.push({ method: 'upi' as const, amount: splitPayments.upi })
    
    completeBill(bill.id, payments)
    setShowSplitModal(false)
    setSplitPayments({ cash: 0, card: 0, upi: 0 })
  }
  
  const handleOpenDay = () => {
    const cash = parseFloat(openingCash) || 0
    openBusinessDay(cash)
    setOpeningCash('')
    setShowOpenDayModal(false)
  }

  if (!mounted) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    )
  }

  // Show day status banner
  const isDayOpen = currentBusinessDay?.status === 'open'
  const isFromPreviousDay = currentBusinessDay && currentBusinessDay.date !== new Date().toISOString().split('T')[0]

  return (
    <div className="flex flex-col lg:flex-row h-full">
      {/* Menu Section */}
      <div className="flex-1 flex flex-col p-4 pb-20 md:pb-4 overflow-hidden">
        {/* Business Day Status Banner */}
        {currentBusinessDay && (
          <div className={cn(
            "mb-4 p-3 rounded-lg flex items-center gap-3",
            isDayOpen 
              ? isFromPreviousDay 
                ? "bg-amber-500/10 border border-amber-200" 
                : "bg-green-500/10 border border-green-200"
              : "bg-red-500/10 border border-red-200"
          )}>
            {isDayOpen ? (
              <>
                <Clock className={cn("w-5 h-5", isFromPreviousDay ? "text-amber-600" : "text-green-600")} />
                <div className="flex-1">
                  <p className={cn("font-medium text-sm", isFromPreviousDay ? "text-amber-700" : "text-green-700")}>
                    {t('dayOpen')} - {new Date(currentBusinessDay.date).toLocaleDateString('en-IN', { 
                      weekday: 'short', 
                      day: 'numeric', 
                      month: 'short' 
                    })}
                  </p>
                  {isFromPreviousDay && (
                    <p className="text-xs text-amber-600">Previous day not closed - bills will attach to that day</p>
                  )}
                </div>
                <Badge variant="outline" className={cn(
                  "shrink-0",
                  isFromPreviousDay ? "bg-amber-500/20 text-amber-700" : "bg-green-500/20 text-green-700"
                )}>
                  {t('openingCash')}: ₹{currentBusinessDay.openingCash}
                </Badge>
              </>
            ) : (
              <>
                <AlertCircle className="w-5 h-5 text-red-600" />
                <div className="flex-1">
                  <p className="font-medium text-sm text-red-700">{t('dayClosed')}</p>
                  <p className="text-xs text-red-600">Open a new day to start billing</p>
                </div>
                <Button size="sm" onClick={() => setShowOpenDayModal(true)}>
                  {t('openDay')}
                </Button>
              </>
            )}
          </div>
        )}
        
        {/* Search and Categories */}
        <div className="space-y-3 mb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder={t('search')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-card"
            />
          </div>
          
          <ScrollArea className="w-full">
            <div className="flex gap-2 pb-2">
              {categories.map((category) => (
                <Button
                  key={category}
                  variant={selectedCategory === category ? 'default' : 'secondary'}
                  size="sm"
                  onClick={() => setSelectedCategory(category)}
                  className="shrink-0"
                >
                  {category === 'All' ? t('allCategories') : category}
                </Button>
              ))}
            </div>
          </ScrollArea>
        </div>
        
        {/* Menu Grid */}
        <ScrollArea className="flex-1">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
            {filteredItems.map((item) => {
              const cartItem = cart.find((i) => i.id === item.id)
              const isLowStock = item.stock <= item.lowStockThreshold
              
              return (
                <Card
                  key={item.id}
                  className={cn(
                    'p-3 cursor-pointer transition-all hover:shadow-md active:scale-[0.98]',
                    cartItem && 'ring-2 ring-primary',
                    (item.stock === 0 || !isDayOpen) && 'opacity-50 cursor-not-allowed'
                  )}
                  onClick={() => item.stock > 0 && isDayOpen && addToCart(item)}
                >
                  <div className="flex flex-col h-full">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-medium text-sm leading-tight line-clamp-2">
                        {item.nameTranslations[language]}
                      </h3>
                      {cartItem && (
                        <Badge variant="default" className="shrink-0 ml-1">
                          {cartItem.quantity}
                        </Badge>
                      )}
                    </div>
                    <div className="mt-auto flex items-center justify-between">
                      <span className="text-primary font-semibold">
                        ₹{item.price}
                      </span>
                      {isLowStock && item.stock > 0 && (
                        <Badge variant="outline" className="text-xs bg-warning/10 text-warning-foreground border-warning/30">
                          {item.stock} left
                        </Badge>
                      )}
                      {item.stock === 0 && (
                        <Badge variant="destructive" className="text-xs">
                          Out
                        </Badge>
                      )}
                    </div>
                  </div>
                </Card>
              )
            })}
          </div>
        </ScrollArea>
      </div>
      
      {/* Cart Section */}
      <div className="w-full lg:w-96 bg-card border-l border-border flex flex-col">
        <div className="p-4 border-b border-border">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-lg">{t('cart')}</h2>
            {cart.length > 0 && (
              <Button variant="ghost" size="sm" onClick={clearCart}>
                <Trash2 className="w-4 h-4 mr-1" />
                {t('clearCart')}
              </Button>
            )}
          </div>
        </div>
        
        <ScrollArea className="flex-1 p-4">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 text-muted-foreground">
              <Receipt className="w-12 h-12 mb-2 opacity-30" />
              <p className="text-sm">No items in cart</p>
            </div>
          ) : (
            <div className="space-y-3">
              {cart.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 p-3 bg-secondary/50 rounded-lg"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">
                      {item.nameTranslations[language]}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      ₹{item.price} x {item.quantity} = ₹{item.price * item.quantity}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                    >
                      <Minus className="w-3 h-3" />
                    </Button>
                    <span className="w-8 text-center font-medium">{item.quantity}</span>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                    >
                      <Plus className="w-3 h-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive"
                      onClick={() => removeFromCart(item.id)}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
        
        {/* Cart Summary */}
        <div className="p-4 border-t border-border space-y-4">
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">{t('subtotal')}</span>
              <span>₹{subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">{t('gst')}</span>
              <span>₹{gst.toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-semibold text-lg pt-2 border-t border-border">
              <span>{t('total')}</span>
              <span className="text-primary">₹{total.toFixed(2)}</span>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-2">
            <Button
              variant="outline"
              className="col-span-2"
              disabled={cart.length === 0 || !isDayOpen}
              onClick={() => setShowSplitModal(true)}
            >
              <Split className="w-4 h-4 mr-2" />
              {t('splitPayment')}
            </Button>
            <Button
              variant="secondary"
              disabled={cart.length === 0 || !isDayOpen}
              onClick={() => setShowPaymentModal(true)}
            >
              {t('pay')}
            </Button>
            <Button
              disabled={cart.length === 0 || !isDayOpen}
              onClick={() => handlePayment('cash')}
            >
              <Banknote className="w-4 h-4 mr-2" />
              {t('cash')}
            </Button>
          </div>
        </div>
      </div>
      
      {/* Open Day Modal */}
      <Dialog open={showOpenDayModal} onOpenChange={setShowOpenDayModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t('openDay')}</DialogTitle>
            <DialogDescription>Enter the opening cash to start a new business day</DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="opening-cash">{t('openingCash')}</Label>
            <Input
              id="opening-cash"
              type="number"
              placeholder="0"
              value={openingCash}
              onChange={(e) => setOpeningCash(e.target.value)}
              className="text-2xl h-14 mt-2"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowOpenDayModal(false)}>
              {t('cancel')}
            </Button>
            <Button onClick={handleOpenDay}>
              {t('openDay')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Payment Modal */}
      <Dialog open={showPaymentModal} onOpenChange={setShowPaymentModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Select Payment Method</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="text-center text-2xl font-bold text-primary mb-4">
              ₹{total.toFixed(2)}
            </div>
            <Button
              size="lg"
              className="w-full"
              onClick={() => handlePayment('cash')}
            >
              <Banknote className="w-5 h-5 mr-3" />
              {t('cash')}
            </Button>
            <Button
              size="lg"
              variant="secondary"
              className="w-full"
              onClick={() => handlePayment('card')}
            >
              <CreditCard className="w-5 h-5 mr-3" />
              {t('card')}
            </Button>
            <Button
              size="lg"
              variant="secondary"
              className="w-full"
              onClick={() => handlePayment('upi')}
            >
              <Smartphone className="w-5 h-5 mr-3" />
              {t('upi')}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      
      {/* Split Payment Modal */}
      <Dialog open={showSplitModal} onOpenChange={setShowSplitModal}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t('splitPayment')}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="text-center text-xl font-bold text-primary mb-4">
              Total: ₹{total.toFixed(2)}
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Banknote className="w-5 h-5 text-muted-foreground" />
                <span className="w-16">{t('cash')}</span>
                <Input
                  type="number"
                  value={splitPayments.cash || ''}
                  onChange={(e) => setSplitPayments({ ...splitPayments, cash: Number(e.target.value) || 0 })}
                  placeholder="0"
                  className="flex-1"
                />
              </div>
              <div className="flex items-center gap-3">
                <CreditCard className="w-5 h-5 text-muted-foreground" />
                <span className="w-16">{t('card')}</span>
                <Input
                  type="number"
                  value={splitPayments.card || ''}
                  onChange={(e) => setSplitPayments({ ...splitPayments, card: Number(e.target.value) || 0 })}
                  placeholder="0"
                  className="flex-1"
                />
              </div>
              <div className="flex items-center gap-3">
                <Smartphone className="w-5 h-5 text-muted-foreground" />
                <span className="w-16">{t('upi')}</span>
                <Input
                  type="number"
                  value={splitPayments.upi || ''}
                  onChange={(e) => setSplitPayments({ ...splitPayments, upi: Number(e.target.value) || 0 })}
                  placeholder="0"
                  className="flex-1"
                />
              </div>
            </div>
            
            <div className="pt-4 border-t border-border">
              <div className="flex justify-between text-sm mb-2">
                <span>Split Total</span>
                <span className={cn(
                  (splitPayments.cash + splitPayments.card + splitPayments.upi) === total 
                    ? 'text-accent' 
                    : 'text-destructive'
                )}>
                  ₹{(splitPayments.cash + splitPayments.card + splitPayments.upi).toFixed(2)}
                </span>
              </div>
              <Button
                className="w-full"
                onClick={handleSplitPayment}
                disabled={(splitPayments.cash + splitPayments.card + splitPayments.upi) !== total}
              >
                {t('complete')}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
