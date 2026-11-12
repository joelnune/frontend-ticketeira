import { useEffect, useState } from "react";
import { getCartItems, type CartItem } from "../api/cart";
import "./CheckoutPage.css";

export default function CheckoutPage() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"pix" | "card">("pix");


  useEffect(() => {
    const controller = new AbortController();

    async function loadCart() {
      setIsLoading(true);
      setHasError(false);
      try {
        const data = await getCartItems();
        setItems(data);
      } catch (err) {
        if (controller.signal.aborted) return;
        console.error(err);
        setHasError(true);
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }

    loadCart();
    return () => controller.abort();
  }, []);

  const total = items.reduce(
    (sum, item) => sum + Number(item.unit_price) * item.quantity,
    0
  );

  return (
    <div className="checkout-page">
      <h1 className="checkout-page__title">Finalizar compra</h1>

      <div className="checkout-page__grid">
        <div className="content-card checkout-page__payment">
          <h2 className="event-section__title">Forma de pagamento</h2>

          <div className="payment-method-list">
            <label className="payment-method-option">
              <input
                type="radio"
                name="payment-method"
                value="pix"
                checked={paymentMethod === "pix"}
                onChange={() => setPaymentMethod("pix")}
              />
              PIX
            </label>

            <label className="payment-method-option">
              <input
                type="radio"
                name="payment-method"
                value="card"
                checked={paymentMethod === "card"}
                onChange={() => setPaymentMethod("card")}
              />
              Cartão
            </label>
          </div>
        </div>

        <div className="checkout-page__right">
          <div className="content-card checkout-page__items">
            <h2 className="event-section__title">Itens do carrinho</h2>

            {isLoading ? (
              <p className="page-status">Carregando carrinho...</p>
            ) : hasError ? (
              <p className="page-status page-status--error">
                Não foi possível carregar o carrinho.
              </p>
            ) : items.length === 0 ? (
              <p className="page-status">Seu carrinho está vazio.</p>
            ) : (
              <ul className="checkout-item-list">
                {items.map((item) => (
                  <li key={item.id} className="checkout-item">
                    <div className="checkout-item__info">
                      <span className="checkout-item__name">
                        {item.ticket_type_name} — {item.event_name}
                      </span>
                      <span className="checkout-item__quantity">
                        {item.quantity} x R$ {Number(item.unit_price).toFixed(2)}
                      </span>
                    </div>
                    <span className="checkout-item__subtotal">
                      R$ {(Number(item.unit_price) * item.quantity).toFixed(2)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="content-card checkout-page__summary">
            <h2 className="event-section__title">Resumo</h2>
            <div className="checkout-summary__total">
              <span>Total</span>
              <span>R$ {total.toFixed(2)}</span>
            </div>
            {/* botão de confirmar virá aqui */}
          </div>
        </div>
      </div>
    </div>
  );
}