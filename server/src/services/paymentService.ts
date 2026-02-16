
import { ESCROW_FEE_PERCENT } from '../config';

type InitPaymentResult = { checkoutUrl: string, reference: string };

export const PaymentService = {
  async initPayment(amountCents: number, meta: Record<string, any>): Promise<InitPaymentResult> {
    // Stub: integrate real gateway here (PayFast/Ozow/Stripe/etc.)
    const reference = 'PMT_' + Math.random().toString(36).slice(2);
    const checkoutUrl = `https://payments.example/checkout/${reference}`;
    return { checkoutUrl, reference };
  },
  escrowFee(amountCents: number) {
    return Math.round(amountCents * (ESCROW_FEE_PERCENT / 100));
  }
}
