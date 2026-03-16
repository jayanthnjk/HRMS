// ============================================
// Payment Gateway Service
// Mock implementations for Razorpay, PayTM, PhonePe, GPay
// ============================================

import { OnlinePayment, PaymentGateway, PaymentGatewayConfig } from '../types';

// Gateway configurations (mock)
export const paymentGatewayConfigs: PaymentGatewayConfig[] = [
  { gateway: 'razorpay', enabled: true, merchantId: 'rzp_test_xxxxx', testMode: true },
  { gateway: 'paytm', enabled: true, merchantId: 'PAYTM_TEST_MID', testMode: true },
  { gateway: 'phonepe', enabled: true, merchantId: 'PHONEPE_TEST_MID', testMode: true },
  { gateway: 'gpay', enabled: true, merchantId: 'GPAY_TEST_MID', testMode: true },
];

// Simulate payment processing delay
const simulateDelay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Generate unique transaction ID
const generateTransactionId = (gateway: PaymentGateway): string => {
  const prefixMap: Record<PaymentGateway, string> = { 
    razorpay: 'pay_', 
    paytm: 'PAYTM', 
    phonepe: 'PP', 
    gpay: 'GP',
    card: 'CARD',
    cash: 'CASH',
    insurance: 'INS',
    netbanking: 'NB'
  };
  const prefix = prefixMap[gateway] || 'TXN';
  return `${prefix}${Date.now()}${Math.random().toString(36).substr(2, 9)}`;
};

// Generate order ID
const generateOrderId = (gateway: PaymentGateway): string => {
  const prefixMap: Record<PaymentGateway, string> = { 
    razorpay: 'order_', 
    paytm: 'ORD', 
    phonepe: 'PPORD', 
    gpay: 'GPORD',
    card: 'CARDORD',
    cash: 'CASHORD',
    insurance: 'INSORD',
    netbanking: 'NBORD'
  };
  const prefix = prefixMap[gateway] || 'ORD';
  return `${prefix}${Date.now()}`;
};

export interface PaymentInitResponse {
  success: boolean;
  orderId: string;
  paymentId: string;
  redirectUrl?: string;
  qrCode?: string;
  upiDeepLink?: string;
  error?: string;
}

export interface PaymentVerifyResponse {
  success: boolean;
  transactionId: string;
  status: OnlinePayment['status'];
  message: string;
}

// ============================================
// RAZORPAY INTEGRATION
// ============================================
export const razorpayService = {
  async initiate(_amount: number, _billId: string, _patientName: string, _email: string, _phone: string): Promise<PaymentInitResponse> {
    await simulateDelay(500);
    const orderId = generateOrderId('razorpay');
    const paymentId = generateTransactionId('razorpay');
    
    // In production, this would call Razorpay API to create order
    return {
      success: true,
      orderId,
      paymentId,
      redirectUrl: `https://checkout.razorpay.com/v1/checkout.js?order_id=${orderId}`,
    };
  },

  async verify(paymentId: string, _orderId: string, _signature: string): Promise<PaymentVerifyResponse> {
    await simulateDelay(300);
    // In production, verify signature with Razorpay
    return {
      success: true,
      transactionId: paymentId,
      status: 'success',
      message: 'Payment verified successfully',
    };
  },

  async refund(_paymentId: string, _amount: number): Promise<{ success: boolean; refundId: string }> {
    await simulateDelay(500);
    return { success: true, refundId: `rfnd_${Date.now()}` };
  },
};

// ============================================
// PAYTM INTEGRATION
// ============================================
export const paytmService = {
  async initiate(_amount: number, _billId: string, _patientName: string, _phone: string): Promise<PaymentInitResponse> {
    await simulateDelay(500);
    const orderId = generateOrderId('paytm');
    const paymentId = generateTransactionId('paytm');
    
    return {
      success: true,
      orderId,
      paymentId,
      redirectUrl: `https://securegw-stage.paytm.in/theia/processTransaction?ORDER_ID=${orderId}`,
    };
  },

  async verify(_orderId: string): Promise<PaymentVerifyResponse> {
    await simulateDelay(300);
    return {
      success: true,
      transactionId: generateTransactionId('paytm'),
      status: 'success',
      message: 'Payment successful',
    };
  },

  async checkStatus(_orderId: string): Promise<{ status: string; amount: number }> {
    await simulateDelay(200);
    return { status: 'TXN_SUCCESS', amount: 0 };
  },
};

// ============================================
// PHONEPE INTEGRATION
// ============================================
export const phonePeService = {
  async initiate(amount: number, _billId: string, _phone: string): Promise<PaymentInitResponse> {
    await simulateDelay(500);
    const orderId = generateOrderId('phonepe');
    const paymentId = generateTransactionId('phonepe');
    
    return {
      success: true,
      orderId,
      paymentId,
      upiDeepLink: `phonepe://pay?pa=hospital@ybl&pn=MultiSpecHospital&am=${amount}&tr=${orderId}&cu=INR`,
      qrCode: `upi://pay?pa=hospital@ybl&pn=MultiSpecHospital&am=${amount}&tr=${orderId}&cu=INR`,
    };
  },

  async checkStatus(transactionId: string): Promise<PaymentVerifyResponse> {
    await simulateDelay(300);
    return {
      success: true,
      transactionId,
      status: 'success',
      message: 'Payment received',
    };
  },
};

// ============================================
// GOOGLE PAY INTEGRATION
// ============================================
export const gpayService = {
  async initiate(amount: number, _billId: string): Promise<PaymentInitResponse> {
    await simulateDelay(500);
    const orderId = generateOrderId('gpay');
    const paymentId = generateTransactionId('gpay');
    
    return {
      success: true,
      orderId,
      paymentId,
      upiDeepLink: `tez://upi/pay?pa=hospital@okaxis&pn=MultiSpecHospital&am=${amount}&tr=${orderId}&cu=INR`,
      qrCode: `upi://pay?pa=hospital@okaxis&pn=MultiSpecHospital&am=${amount}&tr=${orderId}&cu=INR`,
    };
  },

  async checkStatus(transactionId: string): Promise<PaymentVerifyResponse> {
    await simulateDelay(300);
    return {
      success: true,
      transactionId,
      status: 'success',
      message: 'Payment completed via Google Pay',
    };
  },
};

// ============================================
// UNIFIED PAYMENT SERVICE
// ============================================
export const paymentService = {
  async initiatePayment(
    gateway: PaymentGateway,
    amount: number,
    billId: string,
    patientDetails: { name: string; email: string; phone: string }
  ): Promise<PaymentInitResponse> {
    switch (gateway) {
      case 'razorpay':
        return razorpayService.initiate(amount, billId, patientDetails.name, patientDetails.email, patientDetails.phone);
      case 'paytm':
        return paytmService.initiate(amount, billId, patientDetails.name, patientDetails.phone);
      case 'phonepe':
        return phonePeService.initiate(amount, billId, patientDetails.phone);
      case 'gpay':
        return gpayService.initiate(amount, billId);
      default:
        return { success: false, orderId: '', paymentId: '', error: 'Unsupported gateway' };
    }
  },

  async verifyPayment(gateway: PaymentGateway, params: Record<string, string>): Promise<PaymentVerifyResponse> {
    switch (gateway) {
      case 'razorpay':
        return razorpayService.verify(params.paymentId, params.orderId, params.signature);
      case 'paytm':
        return paytmService.verify(params.orderId);
      case 'phonepe':
        return phonePeService.checkStatus(params.transactionId);
      case 'gpay':
        return gpayService.checkStatus(params.transactionId);
      default:
        return { success: false, transactionId: '', status: 'failed', message: 'Unsupported gateway' };
    }
  },

  async processRefund(gateway: PaymentGateway, paymentId: string, amount: number): Promise<{ success: boolean; refundId?: string; error?: string }> {
    if (gateway === 'razorpay') {
      return razorpayService.refund(paymentId, amount);
    }
    return { success: false, error: 'Refund not supported for this gateway' };
  },

  getAvailableGateways(): PaymentGatewayConfig[] {
    return paymentGatewayConfigs.filter(g => g.enabled);
  },

  isGatewayEnabled(gateway: PaymentGateway): boolean {
    return paymentGatewayConfigs.find(g => g.gateway === gateway)?.enabled ?? false;
  },
};

export default paymentService;
