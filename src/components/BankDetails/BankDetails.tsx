import React from "react";
import { formatIban, type BankAccount } from "../../config/payment";
import "./BankDetails.css";

/** بيانات التحويل كما أدخلها المدير. لا تُعرض إلا بعد التحقق من اكتمالها. */
const BankDetails: React.FC<{ account: BankAccount }> = ({ account }) => (
  <div className="bank-details">
    <h4>بيانات الحساب البنكي</h4>
    <dl>
      <div>
        <dt>البنك</dt>
        <dd>{account.bankName}</dd>
      </div>
      <div>
        <dt>اسم الحساب</dt>
        <dd>{account.accountName}</dd>
      </div>
      <div>
        <dt>رقم الآيبان</dt>
        <dd>
          <bdi dir="ltr" className="bank-iban">
            {formatIban(account.iban)}
          </bdi>
        </dd>
      </div>
    </dl>
    <p className="bank-note">يرجى إرسال إيصال التحويل عبر الواتساب</p>
  </div>
);

export default BankDetails;
