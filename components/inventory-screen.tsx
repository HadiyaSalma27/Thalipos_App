'use client'

import { useStore, useTranslation, type MenuItem, type Language } from '@/lib/store'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { 
  Search, 
  Plus, 
  Pencil, 
  Trash2,
  Package,
  AlertTriangle
} from 'lucide-react'
import { useState, useMemo } from 'react'
import { cn } from '@/lib/utils'

const categories = ['South Indian', 'North Indian', 'Beverages', 'Snacks', 'Meals']

export function InventoryScreen() {
  const t = useTranslation()
  const language = useStore((state) => state.language)
  const menuItems = useStore((state) => state.menuItems)
  const addMenuItem = useStore((state) => state.addMenuItem)
  const updateMenuItem = useStore((state) => state.updateMenuItem)
  const deleteMenuItem = useStore((state) => state.deleteMenuItem)
  
  const [searchQuery, setSearchQuery] = useState('')
  const [filterCategory, setFilterCategory] = useState('all')
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null)
  
  const [formData, setFormData] = useState({
    name: '',
    nameEn: '',
    nameTa: '',
    nameHi: '',
    nameMl: '',
    price: '',
    category: '',
    gstRate: '5',
    stock: '',
    unit: 'pcs',
    lowStockThreshold: '10',
  })
  
  const filteredItems = useMemo(() => {
    return menuItems.filter((item) => {
      const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.nameTranslations[language].toLowerCase().includes(searchQuery.toLowerCase())
      const matchesCategory = filterCategory === 'all' || item.category === filterCategory
      return matchesSearch && matchesCategory
    })
  }, [menuItems, searchQuery, filterCategory, language])
  
  const lowStockCount = menuItems.filter((item) => item.stock <= item.lowStockThreshold).length
  const outOfStockCount = menuItems.filter((item) => item.stock === 0).length
  
  const resetForm = () => {
    setFormData({
      name: '',
      nameEn: '',
      nameTa: '',
      nameHi: '',
      nameMl: '',
      price: '',
      category: '',
      gstRate: '5',
      stock: '',
      unit: 'pcs',
      lowStockThreshold: '10',
    })
    setEditingItem(null)
  }
  
  const handleEdit = (item: MenuItem) => {
    setEditingItem(item)
    setFormData({
      name: item.name,
      nameEn: item.nameTranslations.en,
      nameTa: item.nameTranslations.ta,
      nameHi: item.nameTranslations.hi,
      nameMl: item.nameTranslations.ml,
      price: item.price.toString(),
      category: item.category,
      gstRate: item.gstRate.toString(),
      stock: item.stock.toString(),
      unit: item.unit,
      lowStockThreshold: item.lowStockThreshold.toString(),
    })
    setShowAddDialog(true)
  }
  
  const handleSave = () => {
    const nameTranslations: Record<Language, string> = {
      en: formData.nameEn || formData.name,
      ta: formData.nameTa || formData.name,
      hi: formData.nameHi || formData.name,
      ml: formData.nameMl || formData.name,
    }
    
    if (editingItem) {
      updateMenuItem(editingItem.id, {
        name: formData.name,
        nameTranslations,
        price: Number(formData.price),
        category: formData.category,
        gstRate: Number(formData.gstRate),
        stock: Number(formData.stock),
        unit: formData.unit,
        lowStockThreshold: Number(formData.lowStockThreshold),
      })
    } else {
      const newItem: MenuItem = {
        id: Date.now().toString(),
        name: formData.name,
        nameTranslations,
        price: Number(formData.price),
        category: formData.category,
        gstRate: Number(formData.gstRate),
        stock: Number(formData.stock),
        unit: formData.unit,
        lowStockThreshold: Number(formData.lowStockThreshold),
      }
      addMenuItem(newItem)
    }
    
    setShowAddDialog(false)
    resetForm()
  }
  
  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this item?')) {
      deleteMenuItem(id)
    }
  }
  
  const handleStockUpdate = (id: string, newStock: number) => {
    updateMenuItem(id, { stock: Math.max(0, newStock) })
  }

  return (
    <div className="flex-1 p-4 md:p-6 pb-24 md:pb-6 overflow-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold">{t('inventory')}</h1>
          <p className="text-muted-foreground text-sm">{menuItems.length} items total</p>
        </div>
        
        <Dialog open={showAddDialog} onOpenChange={(open) => {
          setShowAddDialog(open)
          if (!open) resetForm()
        }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              {t('addItem')}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingItem ? t('editItem') : t('addItem')}</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label>{t('itemName')} (English)</Label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value, nameEn: e.target.value })}
                  placeholder="e.g., Masala Dosa"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-2">
                <div className="grid gap-2">
                  <Label>Tamil</Label>
                  <Input
                    value={formData.nameTa}
                    onChange={(e) => setFormData({ ...formData, nameTa: e.target.value })}
                    placeholder="தமிழ்"
                  />
                </div>
                <div className="grid gap-2">
                  <Label>Hindi</Label>
                  <Input
                    value={formData.nameHi}
                    onChange={(e) => setFormData({ ...formData, nameHi: e.target.value })}
                    placeholder="हिंदी"
                  />
                </div>
              </div>
              
              <div className="grid gap-2">
                <Label>Malayalam</Label>
                <Input
                  value={formData.nameMl}
                  onChange={(e) => setFormData({ ...formData, nameMl: e.target.value })}
                  placeholder="മലയാളം"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label>{t('price')} (₹)</Label>
                  <Input
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    placeholder="0"
                  />
                </div>
                <div className="grid gap-2">
                  <Label>{t('category')}</Label>
                  <Select
                    value={formData.category}
                    onValueChange={(value) => setFormData({ ...formData, category: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label>{t('gstRate')} (%)</Label>
                  <Select
                    value={formData.gstRate}
                    onValueChange={(value) => setFormData({ ...formData, gstRate: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="5">5%</SelectItem>
                      <SelectItem value="12">12%</SelectItem>
                      <SelectItem value="18">18%</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label>Unit</Label>
                  <Select
                    value={formData.unit}
                    onValueChange={(value) => setFormData({ ...formData, unit: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pcs">Pieces</SelectItem>
                      <SelectItem value="portions">Portions</SelectItem>
                      <SelectItem value="plates">Plates</SelectItem>
                      <SelectItem value="cups">Cups</SelectItem>
                      <SelectItem value="glasses">Glasses</SelectItem>
                      <SelectItem value="kg">Kilograms</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label>{t('stock')}</Label>
                  <Input
                    type="number"
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                    placeholder="0"
                  />
                </div>
                <div className="grid gap-2">
                  <Label>Low Stock Alert</Label>
                  <Input
                    type="number"
                    value={formData.lowStockThreshold}
                    onChange={(e) => setFormData({ ...formData, lowStockThreshold: e.target.value })}
                    placeholder="10"
                  />
                </div>
              </div>
              
              <Button onClick={handleSave} className="w-full mt-4">
                {t('save')}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
      
      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Package className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{menuItems.length}</p>
              <p className="text-xs text-muted-foreground">Total Items</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-warning/10 flex items-center justify-center">
              <AlertTriangle className="h-5 w-5 text-warning-foreground" />
            </div>
            <div>
              <p className="text-2xl font-bold">{lowStockCount}</p>
              <p className="text-xs text-muted-foreground">Low Stock</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-destructive/10 flex items-center justify-center">
              <Package className="h-5 w-5 text-destructive" />
            </div>
            <div>
              <p className="text-2xl font-bold">{outOfStockCount}</p>
              <p className="text-xs text-muted-foreground">Out of Stock</p>
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder={t('search')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={filterCategory} onValueChange={setFilterCategory}>
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('allCategories')}</SelectItem>
            {categories.map((cat) => (
              <SelectItem key={cat} value={cat}>{cat}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      
      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Item</TableHead>
                  <TableHead>{t('category')}</TableHead>
                  <TableHead className="text-right">{t('price')}</TableHead>
                  <TableHead className="text-right">{t('gstRate')}</TableHead>
                  <TableHead className="text-right">{t('stock')}</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredItems.map((item) => {
                  const isLowStock = item.stock <= item.lowStockThreshold
                  const isOutOfStock = item.stock === 0
                  
                  return (
                    <TableRow key={item.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{item.nameTranslations[language]}</p>
                          {language !== 'en' && (
                            <p className="text-xs text-muted-foreground">{item.name}</p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{item.category}</Badge>
                      </TableCell>
                      <TableCell className="text-right font-medium">₹{item.price}</TableCell>
                      <TableCell className="text-right">{item.gstRate}%</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Input
                            type="number"
                            value={item.stock}
                            onChange={(e) => handleStockUpdate(item.id, Number(e.target.value))}
                            className={cn(
                              'w-20 text-right h-8',
                              isOutOfStock && 'border-destructive',
                              isLowStock && !isOutOfStock && 'border-warning'
                            )}
                          />
                          <span className="text-xs text-muted-foreground w-12">{item.unit}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleEdit(item)}
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive hover:text-destructive"
                            onClick={() => handleDelete(item.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
