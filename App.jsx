import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Label } from '@/components/ui/label.jsx'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Textarea } from '@/components/ui/textarea.jsx'
import { Plus, Trash2, Download, Eye, Calculator } from 'lucide-react'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'
import './App.css'

function App() {
  // Customer details state
  const [customer, setCustomer] = useState({
    name: '',
    address: '',
    phone: '',
    email: ''
  })

  // Business details state
  const [business, setBusiness] = useState({
    name: 'Your Business Name',
    address: 'Your Business Address',
    phone: 'Your Phone Number',
    email: 'your@email.com'
  })

  // Items state
  const [items, setItems] = useState([
    { id: 1, name: '', quantity: 1, rate: 0, total: 0 }
  ])

  // Invoice details state
  const [invoiceDetails, setInvoiceDetails] = useState({
    number: `INV-${Date.now()}`,
    date: new Date().toISOString().split('T')[0],
    taxPercentage: 0,
    discountAmount: 0,
    discountType: 'amount' // 'amount' or 'percentage'
  })

  // Calculated totals
  const [totals, setTotals] = useState({
    subtotal: 0,
    taxAmount: 0,
    discountAmount: 0,
    grandTotal: 0
  })

  // Preview mode
  const [showPreview, setShowPreview] = useState(false)

  // Calculate item totals and overall totals
  useEffect(() => {
    // Calculate subtotal from current items
    const subtotal = items.reduce((sum, item) => sum + (item.quantity * item.rate), 0)
    
    // Calculate discount amount
    let discountAmount = 0
    if (invoiceDetails.discountType === 'percentage') {
      discountAmount = (subtotal * invoiceDetails.discountAmount) / 100
    } else {
      discountAmount = invoiceDetails.discountAmount
    }

    // Calculate tax amount (after discount)
    const taxableAmount = subtotal - discountAmount
    const taxAmount = (taxableAmount * invoiceDetails.taxPercentage) / 100

    // Calculate grand total
    const grandTotal = subtotal - discountAmount + taxAmount

    setTotals({
      subtotal,
      taxAmount,
      discountAmount,
      grandTotal
    })
  }, [items, invoiceDetails.taxPercentage, invoiceDetails.discountAmount, invoiceDetails.discountType])

  // Add new item
  const addItem = () => {
    const newItem = {
      id: Date.now(),
      name: '',
      quantity: 1,
      rate: 0,
      total: 0
    }
    setItems([...items, newItem])
  }

  // Remove item
  const removeItem = (id) => {
    if (items.length > 1) {
      setItems(items.filter(item => item.id !== id))
    }
  }

  // Update item
  const updateItem = (id, field, value) => {
    setItems(items.map(item => 
      item.id === id 
        ? { ...item, [field]: field === 'quantity' || field === 'rate' ? parseFloat(value) || 0 : value }
        : item
    ))
  }

  // Update customer details
  const updateCustomer = (field, value) => {
    setCustomer({ ...customer, [field]: value })
  }

  // Update business details
  const updateBusiness = (field, value) => {
    setBusiness({ ...business, [field]: value })
  }

  // Update invoice details
  const updateInvoiceDetails = (field, value) => {
    setInvoiceDetails({ ...invoiceDetails, [field]: value })
  }

  // Generate PDF
  const generatePDF = async () => {
    try {
      // Temporarily show preview mode to capture the invoice
      const wasInPreview = showPreview
      if (!wasInPreview) {
        setShowPreview(true)
        // Wait for the preview to render
        await new Promise(resolve => setTimeout(resolve, 100))
      }

      // Find the invoice content element
      const invoiceElement = document.querySelector('.invoice-content') || document.querySelector('[class*="card"]')
      
      if (!invoiceElement) {
        alert('Unable to find invoice content for PDF generation')
        return
      }

      // Generate canvas from the invoice element
      const canvas = await html2canvas(invoiceElement, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff'
      })

      // Create PDF
      const pdf = new jsPDF('p', 'mm', 'a4')
      const imgWidth = 210 // A4 width in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width

      // Add the image to PDF
      pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, imgWidth, imgHeight)

      // Download the PDF
      pdf.save(`invoice-${invoiceDetails.number}.pdf`)

      // Return to edit mode if we weren't in preview
      if (!wasInPreview) {
        setShowPreview(false)
      }
    } catch (error) {
      console.error('Error generating PDF:', error)
      alert('Error generating PDF. Please try again.')
    }
  }

  if (showPreview) {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-4xl mx-auto">
          <div className="mb-4 flex gap-2">
            <Button onClick={() => setShowPreview(false)} variant="outline">
              <Eye className="w-4 h-4 mr-2" />
              Back to Edit
            </Button>
            <Button onClick={generatePDF} className="bg-blue-600 hover:bg-blue-700">
              <Download className="w-4 h-4 mr-2" />
              Download PDF
            </Button>
          </div>
          
          {/* Invoice Preview */}
          <Card className="bg-white shadow-lg invoice-content">
            <CardContent className="p-8">
              {/* Header */}
              <div className="flex justify-between items-start mb-8">
                <div>
                  <h1 className="text-3xl font-bold text-gray-800 mb-2">INVOICE</h1>
                  <p className="text-gray-600">#{invoiceDetails.number}</p>
                  <p className="text-gray-600">Date: {invoiceDetails.date}</p>
                </div>
                <div className="text-right">
                  <h2 className="text-xl font-semibold text-gray-800">{business.name}</h2>
                  <p className="text-gray-600 whitespace-pre-line">{business.address}</p>
                  <p className="text-gray-600">{business.phone}</p>
                  <p className="text-gray-600">{business.email}</p>
                </div>
              </div>

              {/* Customer Details */}
              <div className="mb-8">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Bill To:</h3>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="font-semibold">{customer.name}</p>
                  <p className="text-gray-600 whitespace-pre-line">{customer.address}</p>
                  <p className="text-gray-600">{customer.phone}</p>
                  <p className="text-gray-600">{customer.email}</p>
                </div>
              </div>

              {/* Items Table */}
              <div className="mb-8">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="border-b-2 border-gray-300">
                      <th className="text-left py-3 px-2 font-semibold">Description</th>
                      <th className="text-center py-3 px-2 font-semibold">Qty</th>
                      <th className="text-right py-3 px-2 font-semibold">Rate</th>
                      <th className="text-right py-3 px-2 font-semibold">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item, index) => (
                      <tr key={item.id} className="border-b border-gray-200">
                        <td className="py-3 px-2">{item.name}</td>
                        <td className="text-center py-3 px-2">{item.quantity}</td>
                        <td className="text-right py-3 px-2">${item.rate.toFixed(2)}</td>
                        <td className="text-right py-3 px-2">${(item.quantity * item.rate).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Totals */}
              <div className="flex justify-end">
                <div className="w-64">
                  <div className="flex justify-between py-2">
                    <span>Subtotal:</span>
                    <span>${totals.subtotal.toFixed(2)}</span>
                  </div>
                  {totals.discountAmount > 0 && (
                    <div className="flex justify-between py-2 text-red-600">
                      <span>Discount:</span>
                      <span>-${totals.discountAmount.toFixed(2)}</span>
                    </div>
                  )}
                  {totals.taxAmount > 0 && (
                    <div className="flex justify-between py-2">
                      <span>Tax ({invoiceDetails.taxPercentage}%):</span>
                      <span>${totals.taxAmount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between py-2 border-t-2 border-gray-300 font-bold text-lg">
                    <span>Total:</span>
                    <span>${totals.grandTotal.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Invoice Generator</h1>
          <p className="text-gray-600">Create professional invoices with ease</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column */}
          <div className="space-y-6">
            {/* Business Details */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calculator className="w-5 h-5" />
                  Business Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="businessName">Business Name</Label>
                  <Input
                    id="businessName"
                    value={business.name}
                    onChange={(e) => updateBusiness('name', e.target.value)}
                    placeholder="Enter your business name"
                  />
                </div>
                <div>
                  <Label htmlFor="businessAddress">Address</Label>
                  <Textarea
                    id="businessAddress"
                    value={business.address}
                    onChange={(e) => updateBusiness('address', e.target.value)}
                    placeholder="Enter your business address"
                    rows={3}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="businessPhone">Phone</Label>
                    <Input
                      id="businessPhone"
                      value={business.phone}
                      onChange={(e) => updateBusiness('phone', e.target.value)}
                      placeholder="Phone number"
                    />
                  </div>
                  <div>
                    <Label htmlFor="businessEmail">Email</Label>
                    <Input
                      id="businessEmail"
                      type="email"
                      value={business.email}
                      onChange={(e) => updateBusiness('email', e.target.value)}
                      placeholder="Email address"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Customer Details */}
            <Card>
              <CardHeader>
                <CardTitle>Customer Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="customerName">Customer Name</Label>
                  <Input
                    id="customerName"
                    value={customer.name}
                    onChange={(e) => updateCustomer('name', e.target.value)}
                    placeholder="Enter customer name"
                  />
                </div>
                <div>
                  <Label htmlFor="customerAddress">Address</Label>
                  <Textarea
                    id="customerAddress"
                    value={customer.address}
                    onChange={(e) => updateCustomer('address', e.target.value)}
                    placeholder="Enter customer address"
                    rows={3}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="customerPhone">Phone</Label>
                    <Input
                      id="customerPhone"
                      value={customer.phone}
                      onChange={(e) => updateCustomer('phone', e.target.value)}
                      placeholder="Phone number"
                    />
                  </div>
                  <div>
                    <Label htmlFor="customerEmail">Email</Label>
                    <Input
                      id="customerEmail"
                      type="email"
                      value={customer.email}
                      onChange={(e) => updateCustomer('email', e.target.value)}
                      placeholder="Email address"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Invoice Details */}
            <Card>
              <CardHeader>
                <CardTitle>Invoice Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="invoiceNumber">Invoice Number</Label>
                    <Input
                      id="invoiceNumber"
                      value={invoiceDetails.number}
                      onChange={(e) => updateInvoiceDetails('number', e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="invoiceDate">Date</Label>
                    <Input
                      id="invoiceDate"
                      type="date"
                      value={invoiceDetails.date}
                      onChange={(e) => updateInvoiceDetails('date', e.target.value)}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Items */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  Items
                  <Button onClick={addItem} size="sm">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Item
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {items.map((item, index) => (
                  <div key={item.id} className="border rounded-lg p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">Item {index + 1}</span>
                      {items.length > 1 && (
                        <Button
                          onClick={() => removeItem(item.id)}
                          variant="outline"
                          size="sm"
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                    <div>
                      <Label>Description</Label>
                      <Input
                        value={item.name}
                        onChange={(e) => updateItem(item.id, 'name', e.target.value)}
                        placeholder="Item description"
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <Label>Quantity</Label>
                        <Input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) => updateItem(item.id, 'quantity', e.target.value)}
                        />
                      </div>
                      <div>
                        <Label>Rate ($)</Label>
                        <Input
                          type="number"
                          min="0"
                          step="0.01"
                          value={item.rate}
                          onChange={(e) => updateItem(item.id, 'rate', e.target.value)}
                        />
                      </div>
                      <div>
                        <Label>Total</Label>
                        <Input
                          value={`$${(item.quantity * item.rate).toFixed(2)}`}
                          readOnly
                          className="bg-gray-50"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Tax and Discount */}
            <Card>
              <CardHeader>
                <CardTitle>Tax & Discount</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="taxPercentage">Tax Percentage (%)</Label>
                  <Input
                    id="taxPercentage"
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    value={invoiceDetails.taxPercentage}
                    onChange={(e) => updateInvoiceDetails('taxPercentage', parseFloat(e.target.value) || 0)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Discount</Label>
                  <div className="flex gap-2">
                    <select
                      value={invoiceDetails.discountType}
                      onChange={(e) => updateInvoiceDetails('discountType', e.target.value)}
                      className="px-3 py-2 border border-gray-300 rounded-md"
                    >
                      <option value="amount">$ Amount</option>
                      <option value="percentage">% Percentage</option>
                    </select>
                    <Input
                      type="number"
                      min="0"
                      step="0.01"
                      value={invoiceDetails.discountAmount}
                      onChange={(e) => updateInvoiceDetails('discountAmount', parseFloat(e.target.value) || 0)}
                      placeholder={invoiceDetails.discountType === 'percentage' ? 'Enter %' : 'Enter amount'}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Totals Summary */}
            <Card>
              <CardHeader>
                <CardTitle>Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span>${totals.subtotal.toFixed(2)}</span>
                  </div>
                  {totals.discountAmount > 0 && (
                    <div className="flex justify-between text-red-600">
                      <span>Discount:</span>
                      <span>-${totals.discountAmount.toFixed(2)}</span>
                    </div>
                  )}
                  {totals.taxAmount > 0 && (
                    <div className="flex justify-between">
                      <span>Tax ({invoiceDetails.taxPercentage}%):</span>
                      <span>${totals.taxAmount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-bold text-lg border-t pt-2">
                    <span>Grand Total:</span>
                    <span>${totals.grandTotal.toFixed(2)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-8 flex justify-center gap-4">
          <Button onClick={() => setShowPreview(true)} size="lg" className="bg-green-600 hover:bg-green-700">
            <Eye className="w-5 h-5 mr-2" />
            Preview Invoice
          </Button>
          <Button onClick={generatePDF} size="lg" className="bg-blue-600 hover:bg-blue-700">
            <Download className="w-5 h-5 mr-2" />
            Generate PDF
          </Button>
        </div>
      </div>
    </div>
  )
}

export default App

