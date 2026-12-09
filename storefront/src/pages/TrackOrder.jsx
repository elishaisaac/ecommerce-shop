import { useState, useEffect } from "react"
import { useLocation } from "react-router-dom"
import { API_URL } from "../config"
import { getImageSrc, formatPrice } from "../utils"
import { usePageTitle } from "../hooks/usePageTitle"
import "./TrackOrder.css"

const STEPS = ["Pending", "Processing", "Shipped", "Delivered"]
const STEP_LABELS = {
  Pending: "Order placed",
  Processing: "Processing",
  Shipped: "Shipped",
  Delivered: "Delivered"
}

function TrackOrder() {
  usePageTitle("Track your order")

  const { state } = useLocation()
  const [orderNumber, setOrderNumber] = useState(state?.orderNumber || "")
  const [email, setEmail] = useState(state?.email || "")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [order, setOrder] = useState(null)

  const lookup = async (number, mail) => {
    setLoading(true)
    setError(null)
    setOrder(null)

    try {
      const res = await fetch(`${API_URL}/api/store/track`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNumber: number, email: mail })
      })
      const result = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(result.message || "Something went wrong. Please try again.")
      setOrder(result.data)
    } catch (err) {
      setError(
        err.message === "Failed to fetch"
          ? "Could not reach the server. Please try again."
          : err.message
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (state?.orderNumber && state?.email) {
      lookup(state.orderNumber, state.email)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleSubmit = (e) => {
    e.preventDefault()
    lookup(orderNumber, email)
  }

  const reset = () => {
    setOrder(null)
    setError(null)
    setOrderNumber("")
    setEmail("")
  }

  const currentIndex = order ? STEPS.indexOf(order.status) : -1
  const isClosed = order && currentIndex === -1

  return (
    <div className="tk-page">
      <div className="container">
        <div className="tk-wrap">

          {!order && (
            <div className="tk-card">
              <h2>Track your order</h2>
              <p className="tk-sub">
                Enter your order number and the email you used at checkout.
              </p>

              <form onSubmit={handleSubmit}>
                <div className="tk-field">
                  <label htmlFor="orderNumber">Order number</label>
                  <input
                    id="orderNumber"
                    value={orderNumber}
                    onChange={e => setOrderNumber(e.target.value)}
                    placeholder="ORD-12345678901"
                    autoComplete="off"
                    required
                  />
                </div>
                <div className="tk-field">
                  <label htmlFor="trackEmail">Email</label>
                  <input
                    id="trackEmail"
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                  />
                </div>

                {error && <div className="tk-error">{error}</div>}

                <button className="tk-btn" type="submit" disabled={loading}>
                  {loading ? "Looking up..." : "Track order"}
                </button>
              </form>
            </div>
          )}

          {order && (
            <>
              <div className="tk-card">
                <div className="tk-head">
                  <div>
                    <div className="tk-label">Order number</div>
                    <div className="tk-number">{order.orderNumber}</div>
                    <div className="tk-label">
                      Placed on{" "}
                      {new Date(order.placedAt).toLocaleDateString(undefined, {
                        day: "numeric",
                        month: "short",
                        year: "numeric"
                      })}
                    </div>
                  </div>
                  <span className={`tk-badge ${isClosed ? "closed" : ""}`}>{order.status}</span>
                </div>

                {isClosed ? (
                  <div className="tk-closed">
                    This order was {order.status.toLowerCase()}. If you have questions, please
                    contact the shop.
                  </div>
                ) : (
                  <ol className="tk-steps">
                    {STEPS.map((step, i) => (
                      <li
                        key={step}
                        className={`${i <= currentIndex ? "done" : ""} ${i === currentIndex ? "current" : ""}`}
                      >
                        <span className="tk-dot">{i < currentIndex ? "✓" : i + 1}</span>
                        <span className="tk-step-label">{STEP_LABELS[step]}</span>
                      </li>
                    ))}
                  </ol>
                )}
              </div>

              <div className="tk-card">
                <h4>Items</h4>
                {order.items.map((item, i) => (
                  <div className="tk-item" key={i}>
                    <img src={getImageSrc(item.image)} alt={item.name} />
                    <div className="tk-item-info">
                      <div className="tk-item-name">{item.name}</div>
                      {item.label && <div className="tk-item-label">{item.label}</div>}
                      <div className="tk-item-label">
                        Qty {item.quantity} × {formatPrice(item.unitPrice)}
                      </div>
                    </div>
                    <div className="tk-item-total">{formatPrice(item.total)}</div>
                  </div>
                ))}

                <div className="tk-totals">
                  <div><span>Subtotal</span><span>{formatPrice(order.subtotal)}</span></div>
                  <div>
                    <span>Delivery{order.deliveryType ? ` (${order.deliveryType})` : ""}</span>
                    <span>{formatPrice(order.deliveryCharge)}</span>
                  </div>
                  <div className="total"><span>Total</span><span>{formatPrice(order.orderTotal)}</span></div>
                </div>

                <div className="tk-meta">
                  {order.paymentMethod && <span>Payment: {order.paymentMethod}</span>}
                  {order.city && <span>Delivering to: {order.city}</span>}
                </div>
              </div>

              <button className="tk-btn secondary" onClick={reset}>Track another order</button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default TrackOrder