import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { getDoc } from "firebase/firestore";
import { storeDoc } from "../../config/store";
import { useStore } from "../../store/useStore";
import { getSettings } from "../../services/firestore";
import {
  EMPTY_BANK_ACCOUNT,
  isBankAccountReady,
  type BankAccount,
} from "../../config/payment";
import BankDetails from "../../components/BankDetails/BankDetails";
import CareContact from "../../components/CareContact/CareContact";
import "./OrderConfirmation.css";

interface ConfirmationOrder {
  id: string;
  total?: number;
  paymentMethod?: string;
  paymentStatus?: string;
  status?: string;
  customer?: string;
}

const OrderConfirmation: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const { storeInfo } = useStore();
  const [order, setOrder] = useState<ConfirmationOrder | null>(null);
  const [bankAccount, setBankAccount] =
    useState<BankAccount>(EMPTY_BANK_ACCOUNT);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!orderId) {
        setLoading(false);
        return;
      }
      try {
        const snap = await getDoc(storeDoc("orders", orderId));
        if (active && snap.exists()) {
          const loaded = { id: snap.id, ...snap.data() } as ConfirmationOrder;
          setOrder(loaded);
          // العميل يحوّل بعد الطلب، فيحتاج رقم الحساب هنا لا في صفحة الدفع فقط.
          if (loaded.paymentMethod === "bank") {
            const settings = await getSettings();
            if (active)
              setBankAccount({
                ...EMPTY_BANK_ACCOUNT,
                ...settings?.payment?.bank,
              });
          }
        }
      } catch (err) {
        console.error("Error loading order confirmation:", err);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [orderId]);

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("ar-SA-u-nu-latn", {
      style: "currency",
      currency: storeInfo.currency || "SAR",
    }).format(price);

  const orderNumber = orderId ? orderId.slice(-8).toUpperCase() : "";

  return (
    <div className="order-confirmation-page">
      <div className="container">
        <div className="confirmation-card">
          {loading ? (
            <div className="confirmation-loading">
              <p>جاري تحميل تفاصيل الطلب…</p>
            </div>
          ) : (
            <>
              <div className="confirmation-icon" aria-hidden="true">
              </div>
              <h1>تم استلام طلبك بنجاح!</h1>
              <p className="confirmation-subtitle">
                شكراً لك على الشراء من {storeInfo.storeName || "متجرنا"}
              </p>

              <div className="confirmation-order-box">
                <span className="label">رقم الطلب</span>
                <span className="order-number">#{orderNumber}</span>
              </div>

              {order?.total != null && (
                <div className="confirmation-total">
                  <span>الإجمالي: </span>
                  <strong>{formatPrice(order.total)}</strong>
                </div>
              )}

              {order?.paymentStatus === "paid" && (
                <div className="confirmation-paid">تم الدفع بنجاح ✓</div>
              )}

              {order?.paymentMethod === "bank" &&
                order.paymentStatus !== "paid" &&
                order.status !== "cancelled" &&
                isBankAccountReady(bankAccount) && (
                  <BankDetails account={bankAccount} />
                )}

              <div className="confirmation-actions">
                {/* الفاتورة أولاً: هي ما يحتاجه العميل فور الدفع. */}
                <Link
                  to={`/invoice/${orderId}`}
                  className="btn btn-primary"
                >
                  تحميل الفاتورة
                </Link>
                <Link to="/account" className="btn btn-outline">
                  عرض طلباتي
                </Link>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => navigate("/products")}
                >
                  مواصلة التسوق
                </button>
              </div>

              <CareContact
                className="confirmation-care"
                title="للاستفسار عن طلبك"
                note="اذكر رقم الطلب عند التواصل معنا."
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmation;
