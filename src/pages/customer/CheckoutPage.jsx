import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import CustomerNavbar from '../../components/common/CustomerNavbar'
import useCartStore from '../../store/cartStore'
import useAuthStore from '../../store/authStore'
import { orderService, paymentService } from '../../services'

const steps = ['Address', 'Delivery', 'Payment', 'Review']
const paymentOptions = [
  { key: 'cod', label: 'Cash on Delivery', helper: 'Pay when your order arrives.' },
  { key: 'qrph', label: 'QR Ph via PayMongo', helper: 'Scan the generated QR code to pay securely.' },
]

const formatPeso = (value) => `PHP ${Number(value || 0).toLocaleString()}`

function CheckoutPage() {
  const navigate = useNavigate()
  const { items, clearCart } = useCartStore()
  const { token } = useAuthStore()
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)

  const [step, setStep] = useState(0)
  const [address, setAddress] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    street: '',
    city: '',
    zip: '',
  })
  const [delivery, setDelivery] = useState('standard')
  const [payment, setPayment] = useState('qrph')
  const [formError, setFormError] = useState('')
  const [paymentError, setPaymentError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [qrCodeUrl, setQrCodeUrl] = useState('')
  const [paymentIntentId, setPaymentIntentId] = useState('')
  const [placedOrder, setPlacedOrder] = useState(null)

  const deliveryFee = delivery === 'standard' ? 500 : 1500
  const total = subtotal + deliveryFee
  const addressFields = ['firstName', 'lastName', 'email', 'phone', 'street', 'city', 'zip']
  const isAddressComplete = addressFields.every((field) => address[field].trim() !== '')

  const handleAddressChange = (key) => (e) => {
    setAddress({ ...address, [key]: e.target.value })
    if (formError) setFormError('')
  }

  const handleAddressContinue = () => {
    if (!isAddressComplete) {
      setFormError('Please fill out every contact and delivery field before continuing.')
      return
    }

    setFormError('')
    setStep(1)
  }

  const handlePlaceOrder = async () => {
    if (!items.length) {
      setFormError('Your cart is empty.')
      return
    }

    setIsSubmitting(true)
    setFormError('')
    setPaymentError('')

    try {
      let qrResult = null

      if (payment === 'qrph') {
        const intentRes = await paymentService.createQrphIntent(
          {
            amount: total,
            description: `Ron and Dubz order for ${address.firstName} ${address.lastName}`.trim(),
          },
          token,
        )

        if (!intentRes.ok || !intentRes.data?.id || !intentRes.data?.client_key) {
          const details = Array.isArray(intentRes.errors)
            ? intentRes.errors.map((error) => error.detail || error.message).filter(Boolean).join(' | ')
            : ''
          throw new Error(details || intentRes.message || `Unable to create PayMongo payment intent (${intentRes.status || 'unknown status'}).`)
        }

        const paymentMethodRes = await paymentService.createQrphPaymentMethod({
          billing: {
            name: `${address.firstName} ${address.lastName}`.trim(),
            email: address.email,
            phone: address.phone,
            address: {
              line1: address.street,
              city: address.city,
              postal_code: address.zip,
              country: 'PH',
            },
          },
        })

        if (!paymentMethodRes.ok || !paymentMethodRes.data?.id) {
          const details = Array.isArray(paymentMethodRes.errors)
            ? paymentMethodRes.errors.map((error) => error.detail || error.message).filter(Boolean).join(' | ')
            : ''
          throw new Error(details || paymentMethodRes.message || 'Unable to create PayMongo QR payment method.')
        }

        const attachRes = await paymentService.attachQrphPaymentMethod({
          intentId: intentRes.data.id,
          clientKey: intentRes.data.client_key,
          paymentMethodId: paymentMethodRes.data.id,
        })

        const imageUrl =
          attachRes?.data?.attributes?.next_action?.code?.image_url ||
          attachRes?.data?.data?.attributes?.next_action?.code?.image_url ||
          ''

        if (!attachRes.ok || !imageUrl) {
          const details = Array.isArray(attachRes.errors)
            ? attachRes.errors.map((error) => error.detail || error.message).filter(Boolean).join(' | ')
            : ''
          throw new Error(details || attachRes.message || 'Unable to generate the QR code.')
        }

        qrResult = {
          paymentIntentId: intentRes.data.id,
          qrCodeUrl: imageUrl,
        }
      }

      const res = await orderService.create(
        {
          items,
          total,
          delivery_type: delivery === 'standard' ? 'Standard Delivery' : 'Express Delivery',
          payment_method: payment === 'qrph' ? 'QR Ph (PayMongo)' : 'Cash on Delivery',
          address: `${address.street}, ${address.city} ${address.zip}`,
        },
        token,
      )

      if (!res.data) {
        throw new Error(res.message || 'Failed to place order. Please try again.')
      }

      if (qrResult) {
        setPlacedOrder(res.data)
        setPaymentIntentId(qrResult.paymentIntentId)
        setQrCodeUrl(qrResult.qrCodeUrl)
        setStep(3)
        return
      }

      clearCart()
      navigate('/home')
      alert('Order placed successfully!')
    } catch (error) {
      setPaymentError(error.message || 'Something went wrong. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const StepIcon = ({ index }) => (
    <div
      className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold ${
        index < step || (step === 3 && index < step)
          ? 'bg-[#B8860B] text-white'
          : index === step
            ? 'bg-[#B8860B] text-white'
            : 'bg-gray-200 text-gray-400'
      }`}
    >
      {index < step ? '✓' : index + 1}
    </div>
  )

  return (
    <div className="min-h-screen bg-[#F5F0E8]">
      <CustomerNavbar />

      <div className="mx-auto max-w-4xl px-8 py-12">
        <div className="mb-10 flex items-center justify-center">
          {steps.map((label, index) => (
            <div key={label} className="flex items-center">
              <div className="flex flex-col items-center">
                <StepIcon index={index} />
                <span className={`mt-1 text-xs font-medium ${index === step ? 'text-[#B8860B]' : 'text-gray-400'}`}>
                  {label}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div className={`mx-2 mb-4 h-0.5 w-24 ${index < step ? 'bg-[#B8860B]' : 'bg-gray-200'}`} />
              )}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-8">
          <div className="col-span-2 rounded-2xl bg-white p-6">
            {step === 0 && (
              <div>
                <h2 className="mb-6 text-xl font-bold text-[#1C1F2E]">Contact & Delivery Info</h2>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    ['First Name', 'firstName'],
                    ['Last Name', 'lastName'],
                    ['Email', 'email'],
                    ['Phone', 'phone'],
                  ].map(([label, key]) => (
                    <div key={key}>
                      <label className="mb-1 block text-sm text-gray-500">{label}</label>
                      <input
                        required
                        value={address[key]}
                        onChange={handleAddressChange(key)}
                        className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-[#B8860B]"
                      />
                    </div>
                  ))}

                  <div className="col-span-2">
                    <label className="mb-1 block text-sm text-gray-500">Street Address</label>
                    <input
                      required
                      value={address.street}
                      onChange={handleAddressChange('street')}
                      className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-[#B8860B]"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-sm text-gray-500">City</label>
                    <input
                      required
                      value={address.city}
                      onChange={handleAddressChange('city')}
                      className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-[#B8860B]"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-sm text-gray-500">ZIP Code</label>
                    <input
                      required
                      value={address.zip}
                      onChange={handleAddressChange('zip')}
                      className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-[#B8860B]"
                    />
                  </div>
                </div>

                {formError && <p className="mt-4 text-sm text-red-500">{formError}</p>}

                <button
                  onClick={handleAddressContinue}
                  className="float-right mt-6 rounded-xl bg-[#1C1F2E] px-8 py-2 font-medium text-white hover:bg-[#2d3148]"
                >
                  Continue
                </button>
              </div>
            )}

            {step === 1 && (
              <div>
                <h2 className="mb-2 text-xl font-bold text-[#1C1F2E]">Delivery Options</h2>
                <div className="mb-6 rounded-xl bg-yellow-50 p-3 text-xs text-yellow-700">
                  Note: Your order contains customized items. Manufacturing will take approximately 2-4 weeks before shipping.
                </div>
                {[
                  { key: 'standard', label: 'Standard Delivery', sub: '5-7 business days (after manufacturing)', price: 500 },
                  { key: 'express', label: 'Express Delivery', sub: '2-3 business days (after manufacturing)', price: 1500 },
                ].map((option) => (
                  <div
                    key={option.key}
                    onClick={() => setDelivery(option.key)}
                    className={`mb-3 flex cursor-pointer items-center justify-between rounded-xl border p-4 transition-colors ${
                      delivery === option.key ? 'border-[#1C1F2E] bg-gray-50' : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`h-4 w-4 rounded-full border-2 ${
                          delivery === option.key ? 'border-[#1C1F2E] bg-[#1C1F2E]' : 'border-gray-300'
                        }`}
                      />
                      <div>
                        <p className="text-sm font-medium text-[#1C1F2E]">{option.label}</p>
                        <p className="text-xs text-gray-400">{option.sub}</p>
                      </div>
                    </div>
                    <span className="font-bold text-[#1C1F2E]">{formatPeso(option.price)}</span>
                  </div>
                ))}
                <div className="mt-6 flex justify-between">
                  <button onClick={() => setStep(0)} className="text-sm text-gray-500 hover:text-[#1C1F2E]">
                    Back
                  </button>
                  <button
                    onClick={() => setStep(2)}
                    className="rounded-xl bg-[#1C1F2E] px-8 py-2 font-medium text-white hover:bg-[#2d3148]"
                  >
                    Continue
                  </button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div>
                <h2 className="mb-6 text-xl font-bold text-[#1C1F2E]">Payment Method</h2>
                <div className="grid grid-cols-1 gap-3">
                  {paymentOptions.map((method) => (
                    <button
                      key={method.key}
                      type="button"
                      onClick={() => setPayment(method.key)}
                      className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 text-left transition-colors ${
                        payment === method.key ? 'border-[#B8860B] bg-yellow-50' : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div
                        className={`h-4 w-4 rounded-full border-2 ${
                          payment === method.key ? 'border-[#B8860B] bg-[#B8860B]' : 'border-gray-300'
                        }`}
                      />
                      <div>
                        <span className="block text-sm font-medium text-[#1C1F2E]">{method.label}</span>
                        <span className="block text-xs text-gray-400">{method.helper}</span>
                      </div>
                    </button>
                  ))}
                </div>
                <div className="mt-6 flex justify-between">
                  <button onClick={() => setStep(1)} className="text-sm text-gray-500 hover:text-[#1C1F2E]">
                    Back
                  </button>
                  <button
                    onClick={() => setStep(3)}
                    className="rounded-xl bg-[#1C1F2E] px-8 py-2 font-medium text-white hover:bg-[#2d3148]"
                  >
                    Continue
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div>
                <h2 className="mb-6 text-xl font-bold text-[#1C1F2E]">Review Order</h2>

                {payment === 'qrph' && (
                  <div className="mb-4 rounded-xl border border-gray-100 p-4">
                    <p className="mb-2 text-sm text-gray-400">QR Ph Payment</p>
                    {!qrCodeUrl ? (
                      <p className="text-sm text-gray-500">
                        Click <span className="font-medium text-[#1C1F2E]">Place Order & Generate QR</span> to create your PayMongo QR code.
                      </p>
                    ) : (
                      <div className="flex flex-col items-center gap-4">
                        <img
                          src={qrCodeUrl}
                          alt="PayMongo QR Ph code"
                          className="h-56 w-56 rounded-xl border border-gray-100 bg-white object-contain"
                        />
                        <div className="text-center">
                          <p className="text-sm font-medium text-[#1C1F2E]">Scan this QR code to pay</p>
                          <p className="text-xs text-gray-400">Payment Intent: {paymentIntentId || '-'}</p>
                          {placedOrder?.order_code && <p className="text-xs text-gray-400">Order: {placedOrder.order_code}</p>}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div className="mb-4 rounded-xl border border-gray-100 p-4">
                  <p className="mb-1 text-sm text-gray-400">Shipping To</p>
                  <p className="font-bold text-[#1C1F2E]">
                    {address.firstName} {address.lastName}
                  </p>
                  <p className="text-sm text-gray-500">
                    {address.street}, {address.city} {address.zip}
                  </p>
                </div>

                <div className="mb-6 rounded-xl border border-gray-100 p-4">
                  <p className="mb-1 text-sm text-gray-400">Payment & Delivery</p>
                  <p className="text-sm text-[#1C1F2E]">
                    Method: <span className="font-medium">{payment === 'qrph' ? 'QR Ph (PayMongo)' : 'Cash on Delivery'}</span>
                  </p>
                  <p className="text-sm text-[#1C1F2E]">
                    Delivery: <span className="font-medium capitalize">{delivery}</span>
                  </p>
                </div>

                {(formError || paymentError) && <p className="mb-4 text-sm text-red-500">{formError || paymentError}</p>}

                <div className="mt-6 flex justify-between">
                  <button onClick={() => setStep(2)} className="text-sm text-gray-500 hover:text-[#1C1F2E]">
                    Back
                  </button>
                  <button
                    onClick={handlePlaceOrder}
                    disabled={isSubmitting}
                    className="rounded-xl bg-[#1C1F2E] px-8 py-2 font-medium text-white hover:bg-[#2d3148] disabled:opacity-60"
                  >
                    {isSubmitting ? 'Processing...' : payment === 'qrph' ? 'Place Order & Generate QR' : 'Place Order'}
                  </button>
                </div>

                {qrCodeUrl && (
                  <div className="mt-4 rounded-xl bg-green-50 p-4 text-sm text-green-700">
                    Your order was created successfully. You can scan the QR above or view it later in{' '}
                    <Link to="/my-orders" className="font-medium underline">
                      My Orders
                    </Link>
                    .
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="h-fit rounded-2xl bg-white p-6">
            <h2 className="mb-4 font-bold text-[#1C1F2E]">Summary</h2>
            {items.map((item) => (
              <div key={item.id} className="mb-3 flex items-center gap-3">
                <img src={item.image} alt={item.name} className="h-12 w-12 rounded-lg object-cover" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-[#1C1F2E]">{item.name}</p>
                  <p className="text-xs text-gray-400">Qty: {item.quantity}</p>
                </div>
                <p className="text-sm font-bold text-[#1C1F2E]">{formatPeso(item.price * item.quantity)}</p>
              </div>
            ))}
            <div className="mt-3 border-t border-gray-100 pt-3">
              <div className="mb-1 flex justify-between text-sm text-gray-500">
                <span>Subtotal</span>
                <span>{formatPeso(subtotal)}</span>
              </div>
              <div className="mb-3 flex justify-between text-sm text-gray-500">
                <span>Delivery Fee</span>
                <span>{formatPeso(deliveryFee)}</span>
              </div>
              <div className="flex justify-between font-bold text-[#1C1F2E]">
                <span>Total</span>
                <span>{formatPeso(total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CheckoutPage
