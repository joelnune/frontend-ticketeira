import { useEffect, useState } from "react";
import { getCartItems, type CartItem } from "../api/cart";
import "./CheckoutPage.css";
import api from "../api/axios";

type PixData = {
  link: string;
  qrcode: string;
  expires_at: string;
};

type CheckoutResponse = {
  id: number;
  payment_method: "pix" | "card";
  status: "pending_payment" | "paid" | "failed";
  items: Array<{
    product_type: string;
    product_id: number;
    batch_id: number;
    quantity: number;
    unit_price: string;
  }>;
  total_amount: string;
  transaction_id: string | null;
  pix_data: PixData | null;
};

export default function CheckoutPage() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"pix" | "card">("pix");

  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [checkoutResult, setCheckoutResult] =
    useState<CheckoutResponse | null>(null);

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

  useEffect(() => {
  if (!checkoutResult || checkoutResult.status === "paid") {
    return;
  }

  const intervalId = setInterval(async () => {
    try {
      const response = await api.get<{ status: string }>(
        `/orders/${checkoutResult.id}/status`
      );

      if (response.data.status === "paid") {
        setCheckoutResult((prev) =>
          prev ? { ...prev, status: "paid" } : prev
        );
      }
    } catch (error) {
      console.error("Erro ao consultar status do pedido:", error);
    }
  }, 3c 000);

  return () => clearInterval(intervalId);
}, [checkoutResult]);

  const total = items.reduce(
    (sum, item) => sum + Number(item.unit_price) * item.quantity,
    0
  );

  async function handleRemoveItem(itemId: number) {
    try {
      await api.delete(`/cart/items/${itemId}`);
      setItems((prev) => prev.filter((item) => item.id !== itemId));
    } catch (error) {
      console.error("Erro ao remover item do carrinho", error);
    }
  }

async function handleCheckout() {
  if (items.length === 0 || isCheckingOut) {
    return;
  }

  setIsCheckingOut(true);
  setCheckoutError(null);

  try {
    const response = await api.post<CheckoutResponse>("/cart/checkout/", {
      payment_method: paymentMethod,
    });

    setCheckoutResult(response.data);
  } catch (error: any) {
    console.error("Erro ao finalizar checkout:", error);

    const message =
      error?.response?.data?.detail ||
      "Não foi possível finalizar a compra. Tente novamente.";

    setCheckoutError(message);
  } finally {
    setIsCheckingOut(false);
  }
}

if (checkoutResult && checkoutResult.status === "paid") {
  return (
    <div className="checkout-page">
      <div className="content-card checkout-success">
        <h1 className="checkout-page__title">
          Compra realizada com sucesso
        </h1>

        <p>Seu pedido foi confirmado e seus ingressos foram gerados.</p>

        <p>
          Pedido: <strong>#{checkoutResult.id}</strong>
        </p>

        <p>
          Total pago:{" "}
          <strong>
            R$ {Number(checkoutResult.total_amount).toFixed(2)}
          </strong>
        </p>

        <p>
          Transação: <strong>{checkoutResult.transaction_id}</strong>
        </p>

        <button
          type="button"
          className="checkout-summary__confirm-button"
          onClick={() => {
            window.location.href = "/tickets";
          }}
        >
          Ver meus ingressos
        </button>
      </div>
    </div>
  );
}

if (checkoutResult && checkoutResult.status !== "paid") {
  const pixData = checkoutResult.pix_data;

  return (
    <div className="checkout-page">
      <div className="content-card checkout-page__pix_details">
        <h1 className="checkout-page__title">Pague com PIX para confirmar</h1>

        <p>Escaneie o QR Code abaixo com o app do seu banco.</p>

        {pixData?.link && (
          <img
            src={pixData.link}
            alt="QR Code para pagamento PIX"
            className="checkout-pix__qrcode-image"
          />
        )}

        {pixData?.qrcode && (
          <div className="checkout-pix__copy-paste">
            <p>Ou copie o código abaixo:</p>
            <code>{pixData.qrcode}</code>
          </div>
        )}

        <p className="page-status">Aguardando confirmação do pagamento...</p>
      </div>
    </div>
  );
}

  return (
    <div className="checkout-page">
      <h1 className="checkout-page__title">Finalizar compra</h1>

      <div className="checkout-page__grid">
        <div className="checkout-page__left">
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
                        {item.quantity} x R${" "}
                        {Number(item.unit_price).toFixed(2)}
                      </span>
                    </div>
                    <span className="checkout-item__subtotal">
                      R$ {(Number(item.unit_price) * item.quantity).toFixed(2)}
                    </span>
                    <button
                      type="button"
                      className="checkout-item__remove"
                      onClick={() => handleRemoveItem(item.id)}
                      aria-label="Remover item"
                    >
                      🗑
                    </button>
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
          </div>

          {checkoutError && (
            <p className="page-status page-status--error">
              {checkoutError}
            </p>
          )}

          <button
            type="button"
            className="checkout-summary__confirm-button"
            onClick={handleCheckout}
            disabled={
              isCheckingOut || isLoading || hasError || items.length === 0
            }
          >
            {isCheckingOut ? "Processando pagamento..." : "Confirmar"}
          </button>
        </div>
      </div>
    </div>
  );
}