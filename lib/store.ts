import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type Language = 'en' | 'ta' | 'hi' | 'ml'

export interface MenuItem {
  id: string
  name: string
  nameTranslations: Record<Language, string>
  price: number
  category: string
  gstRate: number
  stock: number
  unit: string
  lowStockThreshold: number
}

export interface CartItem extends MenuItem {
  quantity: number
}

export interface Payment {
  method: 'cash' | 'card' | 'upi'
  amount: number
}

export interface Bill {
  id: string
  items: CartItem[]
  subtotal: number
  gst: number
  total: number
  payments: Payment[]
  createdAt: Date
  status: 'pending' | 'completed' | 'cancelled'
  tableNumber?: string
  businessDayId: string // Link bill to business day
}

// Collection types
export type CollectionType = 'cash' | 'upi' | 'card' | 'delivery' | 'other'

export interface Collection {
  id: string
  type: CollectionType
  amount: number
  description?: string
  createdAt: Date
  businessDayId: string // Link collection to business day
}

// Expense categories
export type ExpenseCategory = 
  | 'salary'
  | 'rent'
  | 'purchases'
  | 'electricity'
  | 'water'
  | 'lpg'
  | 'waste'
  | 'cleaning'
  | 'repairs'
  | 'transport'
  | 'misc'

export interface Expense {
  id: string
  category: ExpenseCategory
  amount: number
  description?: string
  paymentMethod: 'cash' | 'upi' | 'card'
  createdAt: Date
  businessDayId: string // Link expense to business day
}

// Business Day - Core of the accounting period management
export type BusinessDayStatus = 'open' | 'closed'

export interface BusinessDay {
  id: string
  date: string // YYYY-MM-DD format
  status: BusinessDayStatus
  openedAt: Date
  closedAt?: Date
  openingCash: number
  closingCash?: number
  expectedCash?: number
  cashDifference?: number
  closingNotes?: string
  closedBy?: string // Manager who closed the day
  overrideReason?: string // If day was reopened
  overrideBy?: string // Manager who overrode
  overrideAt?: Date
}

interface StoreState {
  // Language
  language: Language
  setLanguage: (lang: Language) => void
  
  // Menu Items
  menuItems: MenuItem[]
  addMenuItem: (item: MenuItem) => void
  updateMenuItem: (id: string, updates: Partial<MenuItem>) => void
  deleteMenuItem: (id: string) => void
  
  // Cart
  cart: CartItem[]
  addToCart: (item: MenuItem) => void
  removeFromCart: (itemId: string) => void
  updateCartQuantity: (itemId: string, quantity: number) => void
  clearCart: () => void
  
  // Bills
  bills: Bill[]
  currentBill: Bill | null
  createBill: () => Bill
  completeBill: (billId: string, payments: Payment[]) => void
  cancelBill: (billId: string) => void
  
  // Collections
  collections: Collection[]
  addCollection: (collection: Omit<Collection, 'id' | 'createdAt' | 'businessDayId'>) => void
  deleteCollection: (id: string) => void
  
  // Expenses
  expenses: Expense[]
  addExpense: (expense: Omit<Expense, 'id' | 'createdAt' | 'businessDayId'>) => void
  deleteExpense: (id: string) => void
  
  // Business Days
  businessDays: BusinessDay[]
  currentBusinessDay: BusinessDay | null
  openBusinessDay: (openingCash: number) => BusinessDay
  closeBusinessDay: (closingCash: number, notes?: string) => void
  overrideBusinessDay: (businessDayId: string, reason: string, managerPin: string) => boolean
  getOrCreateCurrentBusinessDay: () => BusinessDay
  
  // Manager PIN for overrides
  managerPin: string
  setManagerPin: (pin: string) => void
  
  // Restaurant Info
  restaurantName: string
  gstNumber: string
  setRestaurantInfo: (name: string, gstNumber: string) => void
  
  // Onboarding
  isOnboarded: boolean
  completeOnboarding: () => void
  
  // Helpers
  getCurrentDayCollections: () => Collection[]
  getCurrentDayExpenses: () => Expense[]
  getCurrentDayBills: () => Bill[]
  getBusinessDayCollections: (businessDayId: string) => Collection[]
  getBusinessDayExpenses: (businessDayId: string) => Expense[]
  getBusinessDayBills: (businessDayId: string) => Bill[]
  
  // Reports
  getDateRangeReport: (startDate: string, endDate: string) => {
    totalCollections: number
    totalExpenses: number
    profit: number
    collectionsByType: Record<CollectionType, number>
    expensesByCategory: Record<ExpenseCategory, number>
    billCount: number
    businessDays: BusinessDay[]
  }
}

const defaultMenuItems: MenuItem[] = [
  // South Indian
  { id: '1', name: 'Masala Dosa', nameTranslations: { en: 'Masala Dosa', ta: 'மசாலா தோசை', hi: 'मसाला डोसा', ml: 'മസാല ദോശ' }, price: 80, category: 'South Indian', gstRate: 5, stock: 50, unit: 'pcs', lowStockThreshold: 10 },
  { id: '2', name: 'Idli (2 pcs)', nameTranslations: { en: 'Idli (2 pcs)', ta: 'இட்லி (2)', hi: 'इडली (2)', ml: 'ഇഡ്ഡലി (2)' }, price: 40, category: 'South Indian', gstRate: 5, stock: 100, unit: 'pcs', lowStockThreshold: 20 },
  { id: '3', name: 'Vada (2 pcs)', nameTranslations: { en: 'Vada (2 pcs)', ta: 'வடை (2)', hi: 'वड़ा (2)', ml: 'വട (2)' }, price: 50, category: 'South Indian', gstRate: 5, stock: 80, unit: 'pcs', lowStockThreshold: 15 },
  { id: '4', name: 'Uttapam', nameTranslations: { en: 'Uttapam', ta: 'ஊத்தப்பம்', hi: 'उत्तपम', ml: 'ഉത്തപ്പം' }, price: 70, category: 'South Indian', gstRate: 5, stock: 40, unit: 'pcs', lowStockThreshold: 10 },
  
  // North Indian
  { id: '5', name: 'Paneer Butter Masala', nameTranslations: { en: 'Paneer Butter Masala', ta: 'பன்னீர் பட்டர் மசாலா', hi: 'पनीर बटर मसाला', ml: 'പനീർ ബട്ടർ മസാല' }, price: 180, category: 'North Indian', gstRate: 5, stock: 30, unit: 'portions', lowStockThreshold: 8 },
  { id: '6', name: 'Dal Tadka', nameTranslations: { en: 'Dal Tadka', ta: 'தால் தட்கா', hi: 'दाल तड़का', ml: 'ദാൽ തഡ്ക' }, price: 120, category: 'North Indian', gstRate: 5, stock: 40, unit: 'portions', lowStockThreshold: 10 },
  { id: '7', name: 'Butter Naan', nameTranslations: { en: 'Butter Naan', ta: 'வெண்ணெய் நான்', hi: 'बटर नान', ml: 'ബട്ടർ നാൻ' }, price: 40, category: 'North Indian', gstRate: 5, stock: 60, unit: 'pcs', lowStockThreshold: 15 },
  { id: '8', name: 'Jeera Rice', nameTranslations: { en: 'Jeera Rice', ta: 'சீரக சாதம்', hi: 'जीरा राइस', ml: 'ജീരക റൈസ്' }, price: 90, category: 'North Indian', gstRate: 5, stock: 50, unit: 'portions', lowStockThreshold: 12 },
  
  // Beverages
  { id: '9', name: 'Filter Coffee', nameTranslations: { en: 'Filter Coffee', ta: 'பில்டர் காபி', hi: 'फ़िल्टर कॉफ़ी', ml: 'ഫിൽട്ടർ കാപ്പി' }, price: 30, category: 'Beverages', gstRate: 18, stock: 200, unit: 'cups', lowStockThreshold: 30 },
  { id: '10', name: 'Masala Chai', nameTranslations: { en: 'Masala Chai', ta: 'மசாலா தேநீர்', hi: 'मसाला चाय', ml: 'മസാല ചായ' }, price: 25, category: 'Beverages', gstRate: 18, stock: 200, unit: 'cups', lowStockThreshold: 30 },
  { id: '11', name: 'Lassi', nameTranslations: { en: 'Lassi', ta: 'லஸ்ஸி', hi: 'लस्सी', ml: 'ലസ്സി' }, price: 50, category: 'Beverages', gstRate: 18, stock: 50, unit: 'glasses', lowStockThreshold: 10 },
  { id: '12', name: 'Fresh Lime Soda', nameTranslations: { en: 'Fresh Lime Soda', ta: 'எலுமிச்சை சோடா', hi: 'नींबू सोडा', ml: 'ലൈം സോഡ' }, price: 40, category: 'Beverages', gstRate: 18, stock: 100, unit: 'glasses', lowStockThreshold: 20 },
  
  // Snacks
  { id: '13', name: 'Samosa (2 pcs)', nameTranslations: { en: 'Samosa (2 pcs)', ta: 'சமோசா (2)', hi: 'समोसा (2)', ml: 'സമോസ (2)' }, price: 30, category: 'Snacks', gstRate: 5, stock: 100, unit: 'pcs', lowStockThreshold: 20 },
  { id: '14', name: 'Pav Bhaji', nameTranslations: { en: 'Pav Bhaji', ta: 'பாவ் பாஜி', hi: 'पाव भाजी', ml: 'പാവ് ഭാജി' }, price: 90, category: 'Snacks', gstRate: 5, stock: 40, unit: 'portions', lowStockThreshold: 10 },
  
  // Meals
  { id: '15', name: 'Thali (Veg)', nameTranslations: { en: 'Thali (Veg)', ta: 'தாளி (சைவம்)', hi: 'थाली (शाकाहारी)', ml: 'താളി (വെജ്)' }, price: 150, category: 'Meals', gstRate: 5, stock: 30, unit: 'plates', lowStockThreshold: 8 },
  { id: '16', name: 'Mini Meals', nameTranslations: { en: 'Mini Meals', ta: 'மினி மீல்ஸ்', hi: 'मिनी मील्स', ml: 'മിനി മീൽസ്' }, price: 100, category: 'Meals', gstRate: 5, stock: 40, unit: 'plates', lowStockThreshold: 10 },
]

const generateId = () => Math.random().toString(36).substring(2, 9)

const generateBillId = () => {
  const date = new Date()
  const dateStr = date.toISOString().split('T')[0].replace(/-/g, '')
  const random = Math.random().toString(36).substring(2, 6).toUpperCase()
  return `BILL-${dateStr}-${random}`
}

const generateBusinessDayId = (date: string) => {
  return `BD-${date.replace(/-/g, '')}`
}

const getToday = () => new Date().toISOString().split('T')[0]

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      language: 'en',
      setLanguage: (lang) => set({ language: lang }),
      
      menuItems: defaultMenuItems,
      addMenuItem: (item) => set((state) => ({ menuItems: [...state.menuItems, item] })),
      updateMenuItem: (id, updates) => set((state) => ({
        menuItems: state.menuItems.map((item) =>
          item.id === id ? { ...item, ...updates } : item
        ),
      })),
      deleteMenuItem: (id) => set((state) => ({
        menuItems: state.menuItems.filter((item) => item.id !== id),
      })),
      
      cart: [],
      addToCart: (item) => set((state) => {
        const existingItem = state.cart.find((i) => i.id === item.id)
        if (existingItem) {
          return {
            cart: state.cart.map((i) =>
              i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
            ),
          }
        }
        return { cart: [...state.cart, { ...item, quantity: 1 }] }
      }),
      removeFromCart: (itemId) => set((state) => ({
        cart: state.cart.filter((item) => item.id !== itemId),
      })),
      updateCartQuantity: (itemId, quantity) => set((state) => ({
        cart: quantity <= 0
          ? state.cart.filter((item) => item.id !== itemId)
          : state.cart.map((item) =>
              item.id === itemId ? { ...item, quantity } : item
            ),
      })),
      clearCart: () => set({ cart: [] }),
      
      bills: [],
      currentBill: null,
      createBill: () => {
        const state = get()
        const businessDay = state.getOrCreateCurrentBusinessDay()
        const subtotal = state.cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
        const gst = state.cart.reduce((sum, item) => sum + (item.price * item.quantity * item.gstRate) / 100, 0)
        
        const bill: Bill = {
          id: generateBillId(),
          items: [...state.cart],
          subtotal,
          gst,
          total: subtotal + gst,
          payments: [],
          createdAt: new Date(),
          status: 'pending',
          businessDayId: businessDay.id,
        }
        
        set({ currentBill: bill })
        return bill
      },
      completeBill: (billId, payments) => set((state) => {
        const bill = state.currentBill || state.bills.find((b) => b.id === billId)
        if (!bill) return state
        
        const businessDay = state.getOrCreateCurrentBusinessDay()
        
        const updatedMenuItems = state.menuItems.map((menuItem) => {
          const cartItem = bill.items.find((i) => i.id === menuItem.id)
          if (cartItem) {
            return { ...menuItem, stock: Math.max(0, menuItem.stock - cartItem.quantity) }
          }
          return menuItem
        })
        
        const completedBill: Bill = { 
          ...bill, 
          payments, 
          status: 'completed',
          businessDayId: businessDay.id 
        }
        
        // Auto-add collections based on payments
        const newCollections: Collection[] = payments.map((payment) => ({
          id: generateId(),
          type: payment.method as CollectionType,
          amount: payment.amount,
          description: `Bill ${billId}`,
          createdAt: new Date(),
          businessDayId: businessDay.id,
        }))
        
        return {
          bills: [...state.bills, completedBill],
          collections: [...state.collections, ...newCollections],
          currentBill: null,
          cart: [],
          menuItems: updatedMenuItems,
        }
      }),
      cancelBill: (billId) => set((state) => ({
        bills: state.bills.map((bill) =>
          bill.id === billId ? { ...bill, status: 'cancelled' } : bill
        ),
        currentBill: state.currentBill?.id === billId ? null : state.currentBill,
      })),
      
      // Collections
      collections: [],
      addCollection: (collection) => {
        const state = get()
        const businessDay = state.getOrCreateCurrentBusinessDay()
        set((s) => ({
          collections: [...s.collections, { 
            ...collection, 
            id: generateId(), 
            createdAt: new Date(),
            businessDayId: businessDay.id 
          }],
        }))
      },
      deleteCollection: (id) => set((state) => ({
        collections: state.collections.filter((c) => c.id !== id),
      })),
      
      // Expenses
      expenses: [],
      addExpense: (expense) => {
        const state = get()
        const businessDay = state.getOrCreateCurrentBusinessDay()
        set((s) => ({
          expenses: [...s.expenses, { 
            ...expense, 
            id: generateId(), 
            createdAt: new Date(),
            businessDayId: businessDay.id 
          }],
        }))
      },
      deleteExpense: (id) => set((state) => ({
        expenses: state.expenses.filter((e) => e.id !== id),
      })),
      
      // Business Days
      businessDays: [],
      currentBusinessDay: null,
      
      openBusinessDay: (openingCash) => {
        const today = getToday()
        const businessDayId = generateBusinessDayId(today)
        
        const newBusinessDay: BusinessDay = {
          id: businessDayId,
          date: today,
          status: 'open',
          openedAt: new Date(),
          openingCash,
        }
        
        set((state) => ({
          businessDays: [...state.businessDays, newBusinessDay],
          currentBusinessDay: newBusinessDay,
        }))
        
        return newBusinessDay
      },
      
      closeBusinessDay: (closingCash, notes) => {
        const state = get()
        const businessDay = state.currentBusinessDay
        if (!businessDay) return
        
        // Calculate expected cash
        const collections = state.getBusinessDayCollections(businessDay.id)
        const expenses = state.getBusinessDayExpenses(businessDay.id)
        
        const cashCollections = collections
          .filter(c => c.type === 'cash')
          .reduce((sum, c) => sum + c.amount, 0)
        const cashExpenses = expenses
          .filter(e => e.paymentMethod === 'cash')
          .reduce((sum, e) => sum + e.amount, 0)
        
        const expectedCash = businessDay.openingCash + cashCollections - cashExpenses
        const cashDifference = closingCash - expectedCash
        
        const closedBusinessDay: BusinessDay = {
          ...businessDay,
          status: 'closed',
          closedAt: new Date(),
          closingCash,
          expectedCash,
          cashDifference,
          closingNotes: notes,
        }
        
        set((state) => ({
          businessDays: state.businessDays.map(bd => 
            bd.id === businessDay.id ? closedBusinessDay : bd
          ),
          currentBusinessDay: null,
        }))
      },
      
      overrideBusinessDay: (businessDayId, reason, managerPin) => {
        const state = get()
        if (managerPin !== state.managerPin) return false
        
        const businessDay = state.businessDays.find(bd => bd.id === businessDayId)
        if (!businessDay || businessDay.status !== 'closed') return false
        
        const reopenedBusinessDay: BusinessDay = {
          ...businessDay,
          status: 'open',
          overrideReason: reason,
          overrideBy: 'Manager',
          overrideAt: new Date(),
          closedAt: undefined,
          closingCash: undefined,
          expectedCash: undefined,
          cashDifference: undefined,
        }
        
        set((state) => ({
          businessDays: state.businessDays.map(bd => 
            bd.id === businessDayId ? reopenedBusinessDay : bd
          ),
          currentBusinessDay: reopenedBusinessDay,
        }))
        
        return true
      },
      
      getOrCreateCurrentBusinessDay: () => {
        const state = get()
        const today = getToday()
        
        // Check if we have an open business day
        if (state.currentBusinessDay && state.currentBusinessDay.status === 'open') {
          return state.currentBusinessDay
        }
        
        // Check if today's business day exists and is open
        const todayBusinessDay = state.businessDays.find(
          bd => bd.date === today && bd.status === 'open'
        )
        
        if (todayBusinessDay) {
          set({ currentBusinessDay: todayBusinessDay })
          return todayBusinessDay
        }
        
        // Check if there's an open business day from a previous date (day wasn't closed)
        const openBusinessDay = state.businessDays.find(bd => bd.status === 'open')
        if (openBusinessDay) {
          set({ currentBusinessDay: openBusinessDay })
          return openBusinessDay
        }
        
        // Auto-create a new business day for today with 0 opening cash
        // User should set opening cash properly
        const newBusinessDay: BusinessDay = {
          id: generateBusinessDayId(today),
          date: today,
          status: 'open',
          openedAt: new Date(),
          openingCash: 0,
        }
        
        set((state) => ({
          businessDays: [...state.businessDays, newBusinessDay],
          currentBusinessDay: newBusinessDay,
        }))
        
        return newBusinessDay
      },
      
      managerPin: '1234', // Default PIN
      setManagerPin: (pin) => set({ managerPin: pin }),
      
      restaurantName: '',
      gstNumber: '',
      setRestaurantInfo: (name, gstNumber) => set({ restaurantName: name, gstNumber }),
      
      isOnboarded: false,
      completeOnboarding: () => set({ isOnboarded: true }),
      
      // Helpers for current business day
      getCurrentDayCollections: () => {
        const state = get()
        const businessDay = state.currentBusinessDay
        if (!businessDay) return []
        return state.collections.filter(c => c.businessDayId === businessDay.id)
      },
      
      getCurrentDayExpenses: () => {
        const state = get()
        const businessDay = state.currentBusinessDay
        if (!businessDay) return []
        return state.expenses.filter(e => e.businessDayId === businessDay.id)
      },
      
      getCurrentDayBills: () => {
        const state = get()
        const businessDay = state.currentBusinessDay
        if (!businessDay) return []
        return state.bills.filter(b => 
          b.businessDayId === businessDay.id && b.status === 'completed'
        )
      },
      
      // Helpers for specific business day
      getBusinessDayCollections: (businessDayId) => {
        return get().collections.filter(c => c.businessDayId === businessDayId)
      },
      
      getBusinessDayExpenses: (businessDayId) => {
        return get().expenses.filter(e => e.businessDayId === businessDayId)
      },
      
      getBusinessDayBills: (businessDayId) => {
        return get().bills.filter(b => 
          b.businessDayId === businessDayId && b.status === 'completed'
        )
      },
      
      // Reports
      getDateRangeReport: (startDate, endDate) => {
        const state = get()
        
        // Get business days in range
        const businessDaysInRange = state.businessDays.filter(bd => 
          bd.date >= startDate && bd.date <= endDate
        )
        
        const businessDayIds = new Set(businessDaysInRange.map(bd => bd.id))
        
        // Get collections and expenses for those business days
        const collections = state.collections.filter(c => businessDayIds.has(c.businessDayId))
        const expenses = state.expenses.filter(e => businessDayIds.has(e.businessDayId))
        const bills = state.bills.filter(b => businessDayIds.has(b.businessDayId) && b.status === 'completed')
        
        const totalCollections = collections.reduce((sum, c) => sum + c.amount, 0)
        const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0)
        
        const collectionsByType: Record<CollectionType, number> = {
          cash: 0, upi: 0, card: 0, delivery: 0, other: 0
        }
        collections.forEach(c => {
          collectionsByType[c.type] += c.amount
        })
        
        const expensesByCategory: Record<ExpenseCategory, number> = {
          salary: 0, rent: 0, purchases: 0, electricity: 0, water: 0,
          lpg: 0, waste: 0, cleaning: 0, repairs: 0, transport: 0, misc: 0
        }
        expenses.forEach(e => {
          expensesByCategory[e.category] += e.amount
        })
        
        return {
          totalCollections,
          totalExpenses,
          profit: totalCollections - totalExpenses,
          collectionsByType,
          expensesByCategory,
          billCount: bills.length,
          businessDays: businessDaysInRange,
        }
      },
    }),
    {
      name: 'thalipos-storage',
    }
  )
)

// Collection type labels for UI
export const collectionTypeLabels: Record<CollectionType, string> = {
  cash: 'cash',
  upi: 'upi',
  card: 'card',
  delivery: 'deliverySales',
  other: 'otherIncome',
}

// Expense category labels for UI
export const expenseCategoryLabels: Record<ExpenseCategory, string> = {
  salary: 'salary',
  rent: 'rent',
  purchases: 'purchases',
  electricity: 'electricity',
  water: 'water',
  lpg: 'lpg',
  waste: 'waste',
  cleaning: 'cleaning',
  repairs: 'repairs',
  transport: 'transport',
  misc: 'misc',
}

// Translations
export const translations: Record<Language, Record<string, string>> = {
  en: {
    // Navigation
    billing: 'Billing',
    dashboard: 'Dashboard',
    collections: 'Collections',
    expenses: 'Expenses',
    inventory: 'Inventory',
    closing: 'Day Close',
    settings: 'Settings',
    history: 'History',
    analytics: 'Analytics',
    
    // Common
    search: 'Search items...',
    cart: 'Cart',
    subtotal: 'Subtotal',
    gst: 'GST',
    total: 'Total',
    pay: 'Pay',
    cash: 'Cash',
    card: 'Card',
    upi: 'UPI',
    delivery: 'Delivery',
    other: 'Other',
    splitPayment: 'Split Payment',
    clearCart: 'Clear Cart',
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    add: 'Add',
    edit: 'Edit',
    complete: 'Complete',
    
    // Dashboard
    todayCollection: "Today's Collection",
    todayExpenses: "Today's Expenses",
    todayProfit: "Today's Profit",
    expenseBreakdown: 'Expense Breakdown',
    cashRemaining: 'Cash Remaining',
    billsToday: 'Bills Today',
    
    // Collections
    addCollection: 'Add Collection',
    collectionType: 'Collection Type',
    amount: 'Amount',
    description: 'Description',
    otherIncome: 'Other Income',
    deliverySales: 'Delivery Sales',
    
    // Expenses
    addExpense: 'Add Expense',
    expenseCategory: 'Category',
    salary: 'Salary',
    rent: 'Rent',
    purchases: 'Purchases',
    electricity: 'Electricity',
    water: 'Water',
    lpg: 'LPG/Gas',
    waste: 'Waste Management',
    cleaning: 'Cleaning',
    repairs: 'Repairs',
    transport: 'Transport',
    misc: 'Miscellaneous',
    paymentMethod: 'Payment Method',
    
    // Inventory
    lowStock: 'Low Stock Items',
    addItem: 'Add Item',
    editItem: 'Edit Item',
    deleteItem: 'Delete Item',
    itemName: 'Item Name',
    price: 'Price',
    category: 'Category',
    stock: 'Stock',
    gstRate: 'GST Rate',
    
    // Business Day / Daily Closing
    dailyClosing: 'Daily Closing',
    openingCash: 'Opening Cash',
    closingCash: 'Closing Cash',
    closeDay: 'Close Day',
    dayClosed: 'Day Closed',
    dayOpen: 'Day Open',
    notes: 'Notes',
    openDay: 'Open Day',
    businessDay: 'Business Day',
    dayStatus: 'Day Status',
    reopenDay: 'Reopen Day',
    managerOverride: 'Manager Override',
    enterPin: 'Enter PIN',
    overrideReason: 'Override Reason',
    invalidPin: 'Invalid PIN',
    expectedCash: 'Expected Cash',
    variance: 'Variance',
    
    // History & Analytics
    businessDayHistory: 'Business Day History',
    viewDetails: 'View Details',
    dailyReport: 'Daily',
    weeklyReport: 'Weekly',
    monthlyReport: 'Monthly',
    yearlyReport: 'Yearly',
    dateRange: 'Date Range',
    from: 'From',
    to: 'To',
    profit: 'Profit',
    loss: 'Loss',
    noData: 'No data for this period',
    
    // Settings
    language: 'Language',
    restaurantName: 'Restaurant Name',
    gstNumber: 'GST Number',
    backupData: 'Backup Data',
    restoreData: 'Restore Data',
    clearAllData: 'Clear All Data',
    managerPin: 'Manager PIN',
    
    // Status
    offline: 'Offline Mode',
    online: 'Online',
    
    // Onboarding
    welcome: 'Welcome to ThaliPOS',
    setupRestaurant: 'Set up your restaurant',
    getStarted: 'Get Started',
    allCategories: 'All',
  },
  ta: {
    billing: 'பில்லிங்',
    dashboard: 'டாஷ்போர்டு',
    collections: 'வசூல்',
    expenses: 'செலவுகள்',
    inventory: 'சரக்கு',
    closing: 'நாள் முடிவு',
    settings: 'அமைப்புகள்',
    history: 'வரலாறு',
    analytics: 'பகுப்பாய்வு',
    search: 'தேடு...',
    cart: 'கார்ட்',
    subtotal: 'உப மொத்தம்',
    gst: 'GST',
    total: 'மொத்தம்',
    pay: 'செலுத்து',
    cash: 'பணம்',
    card: 'கார்டு',
    upi: 'UPI',
    delivery: 'டெலிவரி',
    other: 'மற்றவை',
    splitPayment: 'பிரித்து செலுத்து',
    clearCart: 'கார்ட் அழி',
    save: 'சேமி',
    cancel: 'ரத்து',
    delete: 'நீக்கு',
    add: 'சேர்',
    edit: 'திருத்து',
    complete: 'முடி',
    todayCollection: 'இன்றைய வசூல்',
    todayExpenses: 'இன்றைய செலவு',
    todayProfit: 'இன்றைய லாபம்',
    expenseBreakdown: 'செலவு விவரம்',
    cashRemaining: 'மீதம் பணம்',
    billsToday: 'இன்றைய பில்கள்',
    addCollection: 'வசூல் சேர்',
    collectionType: 'வசூல் வகை',
    amount: 'தொகை',
    description: 'விவரம்',
    otherIncome: 'மற்ற வருமானம்',
    deliverySales: 'டெலிவரி விற்பனை',
    addExpense: 'செலவு சேர்',
    expenseCategory: 'வகை',
    salary: 'சம்பளம்',
    rent: 'வாடகை',
    purchases: 'கொள்முதல்',
    electricity: 'மின்சாரம்',
    water: 'தண்ணீர்',
    lpg: 'எல்பிஜி/கேஸ்',
    waste: 'கழிவு மேலாண்மை',
    cleaning: 'சுத்தம்',
    repairs: 'பழுது',
    transport: 'போக்குவரத்து',
    misc: 'இதர',
    paymentMethod: 'செலுத்தும் முறை',
    lowStock: 'குறைந்த சரக்கு',
    addItem: 'சேர்',
    editItem: 'திருத்து',
    deleteItem: 'நீக்கு',
    itemName: 'பொருள் பெயர்',
    price: 'விலை',
    category: 'வகை',
    stock: 'சரக்கு',
    gstRate: 'GST விகிதம்',
    dailyClosing: 'நாள் முடிவு',
    openingCash: 'தொடக்க பணம்',
    closingCash: 'முடிவு பணம்',
    closeDay: 'நாள் முடி',
    dayClosed: 'நாள் முடிந்தது',
    dayOpen: 'நாள் திறந்தது',
    openDay: 'நாள் திற',
    businessDay: 'வணிக நாள்',
    dayStatus: 'நாள் நிலை',
    reopenDay: 'மீண்டும் திற',
    managerOverride: 'மேலாளர் மேலெழுது',
    enterPin: 'PIN உள்ளிடு',
    overrideReason: 'காரணம்',
    invalidPin: 'தவறான PIN',
    expectedCash: 'எதிர்பார்த்த பணம்',
    variance: 'வேறுபாடு',
    businessDayHistory: 'வணிக நாள் வரலாறு',
    viewDetails: 'விவரங்கள்',
    dailyReport: 'தினசரி',
    weeklyReport: 'வாராந்திர',
    monthlyReport: 'மாதாந்திர',
    yearlyReport: 'வருடாந்திர',
    dateRange: 'தேதி வரம்பு',
    from: 'இருந்து',
    to: 'வரை',
    profit: 'லாபம்',
    loss: 'நஷ்டம்',
    noData: 'தரவு இல்லை',
    notes: 'குறிப்புகள்',
    language: 'மொழி',
    restaurantName: 'உணவக பெயர்',
    gstNumber: 'GST எண்',
    backupData: 'தரவு காப்பு',
    restoreData: 'தரவு மீட்டமை',
    clearAllData: 'எல்லாம் அழி',
    managerPin: 'மேலாளர் PIN',
    offline: 'ஆஃப்லைன்',
    online: 'ஆன்லைன்',
    welcome: 'ThaliPOS க்கு வரவேற்கிறோம்',
    setupRestaurant: 'உங்கள் உணவகத்தை அமை',
    getStarted: 'தொடங்கு',
    allCategories: 'அனைத்தும்',
  },
  hi: {
    billing: 'बिलिंग',
    dashboard: 'डैशबोर्ड',
    collections: 'संग्रह',
    expenses: 'खर्चे',
    inventory: 'इन्वेंटरी',
    closing: 'दिन बंद',
    settings: 'सेटिंग्स',
    history: 'इतिहास',
    analytics: 'विश्लेषण',
    search: 'खोजें...',
    cart: 'कार्ट',
    subtotal: 'उप-योग',
    gst: 'GST',
    total: 'कुल',
    pay: 'भुगतान',
    cash: 'नकद',
    card: 'कार्ड',
    upi: 'UPI',
    delivery: 'डिलीवरी',
    other: 'अन्य',
    splitPayment: 'विभाजित भुगतान',
    clearCart: 'कार्ट खाली करें',
    save: 'सहेजें',
    cancel: 'रद्द',
    delete: 'हटाएं',
    add: 'जोड़ें',
    edit: 'संपादित',
    complete: 'पूर्ण',
    todayCollection: 'आज का संग्रह',
    todayExpenses: 'आज के खर्चे',
    todayProfit: 'आज का लाभ',
    expenseBreakdown: 'खर्च विवरण',
    cashRemaining: 'शेष नकद',
    billsToday: 'आज के बिल',
    addCollection: 'संग्रह जोड़ें',
    collectionType: 'संग्रह प्रकार',
    amount: 'राशि',
    description: 'विवरण',
    otherIncome: 'अन्य आय',
    deliverySales: 'डिलीवरी बिक्री',
    addExpense: 'खर्च जोड़ें',
    expenseCategory: 'श्रेणी',
    salary: 'वेतन',
    rent: 'किराया',
    purchases: 'खरीद',
    electricity: 'बिजली',
    water: 'पानी',
    lpg: 'एलपीजी/गैस',
    waste: 'कचरा प्रबंधन',
    cleaning: 'सफाई',
    repairs: 'मरम्मत',
    transport: 'परिवहन',
    misc: 'विविध',
    paymentMethod: 'भुगतान विधि',
    lowStock: 'कम स्टॉक',
    addItem: 'जोड़ें',
    editItem: 'संपादित',
    deleteItem: 'हटाएं',
    itemName: 'आइटम का नाम',
    price: 'कीमत',
    category: 'श्रेणी',
    stock: 'स्टॉक',
    gstRate: 'GST दर',
    dailyClosing: 'दैनिक समापन',
    openingCash: 'शुरुआती नकद',
    closingCash: 'अंतिम नकद',
    closeDay: 'दिन बंद करें',
    dayClosed: 'दिन बंद',
    dayOpen: 'दिन खुला',
    openDay: 'दिन खोलें',
    businessDay: 'व्यापार दिवस',
    dayStatus: 'दिन की स्थिति',
    reopenDay: 'फिर से खोलें',
    managerOverride: 'प्रबंधक ओवरराइड',
    enterPin: 'PIN दर्ज करें',
    overrideReason: 'कारण',
    invalidPin: 'अमान्य PIN',
    expectedCash: 'अपेक्षित नकद',
    variance: 'अंतर',
    businessDayHistory: 'व्यापार दिवस इतिहास',
    viewDetails: 'विवरण देखें',
    dailyReport: 'दैनिक',
    weeklyReport: 'साप्ताहिक',
    monthlyReport: 'मासिक',
    yearlyReport: 'वार्षिक',
    dateRange: 'तिथि सीमा',
    from: 'से',
    to: 'तक',
    profit: 'लाभ',
    loss: 'हानि',
    noData: 'कोई डेटा नहीं',
    notes: 'नोट्स',
    language: 'भाषा',
    restaurantName: 'रेस्टोरेंट का नाम',
    gstNumber: 'GST नंबर',
    backupData: 'डेटा बैकअप',
    restoreData: 'डेटा पुनर्स्थापित',
    clearAllData: 'सभी डेटा साफ़ करें',
    managerPin: 'प्रबंधक PIN',
    offline: 'ऑफ़लाइन',
    online: 'ऑनलाइन',
    welcome: 'ThaliPOS में स्वागत है',
    setupRestaurant: 'अपना रेस्टोरेंट सेटअप करें',
    getStarted: 'शुरू करें',
    allCategories: 'सभी',
  },
  ml: {
    billing: 'ബില്ലിംഗ്',
    dashboard: 'ഡാഷ്‌ബോർഡ്',
    collections: 'ശേഖരണം',
    expenses: 'ചെലവുകൾ',
    inventory: 'ഇൻവെന്ററി',
    closing: 'ദിവസ അവസാനം',
    settings: 'സെറ്റിംഗ്സ്',
    history: 'ചരിത്രം',
    analytics: 'അനലിറ്റിക്സ്',
    search: 'തിരയുക...',
    cart: 'കാർട്ട്',
    subtotal: 'ഉപ-ആകെ',
    gst: 'GST',
    total: 'ആകെ',
    pay: 'പേയ്മെന്റ്',
    cash: 'പണം',
    card: 'കാർഡ്',
    upi: 'UPI',
    delivery: 'ഡെലിവറി',
    other: 'മറ്റുള്ളവ',
    splitPayment: 'വിഭജിച്ച പേയ്മെന്റ്',
    clearCart: 'കാർട്ട് ക്ലിയർ',
    save: 'സേവ്',
    cancel: 'റദ്ദാക്കുക',
    delete: 'ഇല്ലാതാക്കുക',
    add: 'ചേർക്കുക',
    edit: 'എഡിറ്റ്',
    complete: 'പൂർത്തിയാക്കുക',
    todayCollection: 'ഇന്നത്തെ ശേഖരണം',
    todayExpenses: 'ഇന്നത്തെ ചെലവ്',
    todayProfit: 'ഇന്നത്തെ ലാഭം',
    expenseBreakdown: 'ചെലവ് വിശദാംശങ്ങൾ',
    cashRemaining: 'ബാക്കി പണം',
    billsToday: 'ഇന്നത്തെ ബില്ലുകൾ',
    addCollection: 'ശേഖരണം ചേർക്കുക',
    collectionType: 'ശേഖരണ തരം',
    amount: 'തുക',
    description: 'വിവരണം',
    otherIncome: 'മറ്റ് വരുമാനം',
    deliverySales: 'ഡെലിവറി വിൽപ്പന',
    addExpense: 'ചെലവ് ചേർക്കുക',
    expenseCategory: 'വിഭാഗം',
    salary: 'ശമ്പളം',
    rent: 'വാടക',
    purchases: 'വാങ്ങലുകൾ',
    electricity: 'വൈദ്യുതി',
    water: 'വെള്ളം',
    lpg: 'എൽപിജി/ഗ്യാസ്',
    waste: 'മാലിന്യ സംസ്കരണം',
    cleaning: 'ശുചീകരണം',
    repairs: 'അറ്റകുറ്റപ്പണി',
    transport: 'ഗതാഗതം',
    misc: 'മറ്റുള്ളവ',
    paymentMethod: 'പേയ്മെന്റ് രീതി',
    lowStock: 'കുറഞ്ഞ സ്റ്റോക്ക്',
    addItem: 'ചേർക്കുക',
    editItem: 'എഡിറ്റ്',
    deleteItem: 'ഇല്ലാതാക്കുക',
    itemName: 'ഇനത്തിന്റെ പേര്',
    price: 'വില',
    category: 'വിഭാഗം',
    stock: 'സ്റ്റോക്ക്',
    gstRate: 'GST നിരക്ക്',
    dailyClosing: 'ദൈനംദിന ക്ലോസിംഗ്',
    openingCash: 'ഓപ്പണിംഗ് കാഷ്',
    closingCash: 'ക്ലോസിംഗ് കാഷ്',
    closeDay: 'ദിവസം അവസാനിപ്പിക്കുക',
    dayClosed: 'ദിവസം അവസാനിച്ചു',
    dayOpen: 'ദിവസം തുറന്നു',
    openDay: 'ദിവസം തുറക്കുക',
    businessDay: 'ബിസിനസ് ദിനം',
    dayStatus: 'ദിവസ സ്ഥിതി',
    reopenDay: 'വീണ്ടും തുറക്കുക',
    managerOverride: 'മാനേജർ ഓവർറൈഡ്',
    enterPin: 'PIN നൽകുക',
    overrideReason: 'കാരണം',
    invalidPin: 'അസാധുവായ PIN',
    expectedCash: 'പ്രതീക്ഷിച്ച പണം',
    variance: 'വ്യത്യാസം',
    businessDayHistory: 'ബിസിനസ് ദിന ചരിത്രം',
    viewDetails: 'വിശദാംശങ്ങൾ',
    dailyReport: 'ദൈനംദിനം',
    weeklyReport: 'ആഴ്ചയിൽ',
    monthlyReport: 'മാസത്തിൽ',
    yearlyReport: 'വർഷത്തിൽ',
    dateRange: 'തീയതി പരിധി',
    from: 'മുതൽ',
    to: 'വരെ',
    profit: 'ലാഭം',
    loss: 'നഷ്ടം',
    noData: 'ഡാറ്റ ഇല്ല',
    notes: 'കുറിപ്പുകൾ',
    language: 'ഭാഷ',
    restaurantName: 'റെസ്റ്റോറന്റ് പേര്',
    gstNumber: 'GST നമ്പർ',
    backupData: 'ഡാറ്റ ബാക്കപ്പ്',
    restoreData: 'ഡാറ്റ പുനഃസ്ഥാപിക്കുക',
    clearAllData: 'എല്ലാ ഡാറ്റയും മായ്ക്കുക',
    managerPin: 'മാനേജർ PIN',
    offline: 'ഓഫ്‌ലൈൻ',
    online: 'ഓൺലൈൻ',
    welcome: 'ThaliPOS-ലേക്ക് സ്വാഗതം',
    setupRestaurant: 'നിങ്ങളുടെ റെസ്റ്റോറന്റ് സെറ്റപ്പ് ചെയ്യുക',
    getStarted: 'ആരംഭിക്കുക',
    allCategories: 'എല്ലാം',
  },
}

export const useTranslation = () => {
  const language = useStore((state) => state.language)
  return (key: string) => translations[language][key] || translations['en'][key] || key
}
