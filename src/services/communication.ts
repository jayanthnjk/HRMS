// ============================================
// Communication Service
// SMS, Email, WhatsApp Integration
// ============================================

import { CommunicationLog, CommunicationType, CommunicationTemplate } from '../types';

const simulateDelay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// ============================================
// SMS SERVICE
// ============================================
export const smsService = {
  async send(_phone: string, _message: string, _templateId?: string): Promise<{ success: boolean; messageId: string; error?: string }> {
    await simulateDelay(300);
    // In production, integrate with Twilio/MSG91/TextLocal
    return {
      success: true,
      messageId: `SMS_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
    };
  },

  async sendBulk(recipients: { phone: string; message: string }[]): Promise<{ success: boolean; sent: number; failed: number }> {
    await simulateDelay(500);
    return { success: true, sent: recipients.length, failed: 0 };
  },

  async getDeliveryStatus(_messageId: string): Promise<{ status: 'pending' | 'sent' | 'delivered' | 'failed' }> {
    await simulateDelay(200);
    return { status: 'delivered' };
  },
};

// ============================================
// EMAIL SERVICE
// ============================================
export const emailService = {
  async send(_to: string, _subject: string, _body: string, _attachments?: string[]): Promise<{ success: boolean; messageId: string; error?: string }> {
    await simulateDelay(400);
    // In production, integrate with SendGrid/AWS SES/SMTP
    return {
      success: true,
      messageId: `EMAIL_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
    };
  },

  async sendTemplate(_to: string, _templateId: string, _variables: Record<string, string>): Promise<{ success: boolean; messageId: string }> {
    await simulateDelay(400);
    return {
      success: true,
      messageId: `EMAIL_TPL_${Date.now()}`,
    };
  },

  async sendBulk(recipients: { email: string; subject: string; body: string }[]): Promise<{ success: boolean; sent: number; failed: number }> {
    await simulateDelay(600);
    return { success: true, sent: recipients.length, failed: 0 };
  },
};

// ============================================
// WHATSAPP SERVICE
// ============================================
export const whatsappService = {
  async sendText(_phone: string, _message: string): Promise<{ success: boolean; messageId: string; error?: string }> {
    await simulateDelay(350);
    // In production, integrate with Twilio WhatsApp/Gupshup/Meta Business API
    return {
      success: true,
      messageId: `WA_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
    };
  },

  async sendTemplate(_phone: string, _templateName: string, _variables: string[]): Promise<{ success: boolean; messageId: string }> {
    await simulateDelay(350);
    return {
      success: true,
      messageId: `WA_TPL_${Date.now()}`,
    };
  },

  async sendDocument(_phone: string, _documentUrl: string, _caption?: string): Promise<{ success: boolean; messageId: string }> {
    await simulateDelay(500);
    return {
      success: true,
      messageId: `WA_DOC_${Date.now()}`,
    };
  },

  async sendImage(_phone: string, _imageUrl: string, _caption?: string): Promise<{ success: boolean; messageId: string }> {
    await simulateDelay(400);
    return {
      success: true,
      messageId: `WA_IMG_${Date.now()}`,
    };
  },

  async getMessageStatus(_messageId: string): Promise<{ status: 'sent' | 'delivered' | 'read' | 'failed' }> {
    await simulateDelay(200);
    return { status: 'delivered' };
  },
};

// ============================================
// NOTIFICATION TEMPLATES
// ============================================
export const defaultTemplates: CommunicationTemplate[] = [
  {
    id: 'apt_reminder',
    name: 'Appointment Reminder',
    type: 'sms',
    category: 'appointment',
    content: 'Dear {{patientName}}, this is a reminder for your appointment with Dr. {{doctorName}} on {{date}} at {{time}}. Please arrive 15 mins early. - MultiSpec Hospital',
    variables: ['patientName', 'doctorName', 'date', 'time'],
    isActive: true,
  },
  {
    id: 'apt_confirmation',
    name: 'Appointment Confirmation',
    type: 'whatsapp',
    category: 'appointment',
    content: '✅ Appointment Confirmed!\n\nDear {{patientName}},\nYour appointment has been confirmed.\n\n📅 Date: {{date}}\n⏰ Time: {{time}}\n👨‍⚕️ Doctor: Dr. {{doctorName}}\n🏥 Department: {{department}}\n\nPlease carry your ID and previous reports.',
    variables: ['patientName', 'date', 'time', 'doctorName', 'department'],
    isActive: true,
  },
  {
    id: 'lab_report_ready',
    name: 'Lab Report Ready',
    type: 'whatsapp',
    category: 'lab-report',
    content: '🔬 Lab Report Ready\n\nDear {{patientName}},\nYour {{testName}} report is ready.\n\nYou can:\n1. Download from patient portal\n2. Collect from lab reception\n\nFor queries, call: 1800-XXX-XXXX',
    variables: ['patientName', 'testName'],
    isActive: true,
  },
  {
    id: 'bill_generated',
    name: 'Bill Generated',
    type: 'sms',
    category: 'billing',
    content: 'Dear {{patientName}}, Bill #{{billNumber}} of Rs.{{amount}} generated. Pay online at {{paymentLink}} or at hospital counter. - MultiSpec Hospital',
    variables: ['patientName', 'billNumber', 'amount', 'paymentLink'],
    isActive: true,
  },
  {
    id: 'payment_received',
    name: 'Payment Received',
    type: 'whatsapp',
    category: 'billing',
    content: '💰 Payment Received\n\nDear {{patientName}},\nWe have received your payment of ₹{{amount}}.\n\nTransaction ID: {{transactionId}}\nBill No: {{billNumber}}\n\nThank you for choosing MultiSpec Hospital!',
    variables: ['patientName', 'amount', 'transactionId', 'billNumber'],
    isActive: true,
  },
  {
    id: 'prescription_sent',
    name: 'Prescription Sent',
    type: 'email',
    category: 'prescription',
    subject: 'Your Prescription from MultiSpec Hospital',
    content: 'Dear {{patientName}},\n\nPlease find attached your prescription from Dr. {{doctorName}}.\n\nDate of Visit: {{visitDate}}\nDepartment: {{department}}\n\nFor any queries, please contact us.\n\nBest regards,\nMultiSpec Hospital',
    variables: ['patientName', 'doctorName', 'visitDate', 'department'],
    isActive: true,
  },
  {
    id: 'emergency_alert',
    name: 'Emergency Alert',
    type: 'sms',
    category: 'emergency',
    content: 'URGENT: {{patientName}} has been admitted to Emergency. Please contact hospital immediately. - MultiSpec Hospital Emergency: 1800-XXX-XXXX',
    variables: ['patientName'],
    isActive: true,
  },
  {
    id: 'discharge_summary',
    name: 'Discharge Summary',
    type: 'email',
    category: 'prescription',
    subject: 'Discharge Summary - MultiSpec Hospital',
    content: 'Dear {{patientName}},\n\nYou have been discharged from MultiSpec Hospital.\n\nAdmission Date: {{admissionDate}}\nDischarge Date: {{dischargeDate}}\nDepartment: {{department}}\nAttending Doctor: Dr. {{doctorName}}\n\nPlease find attached your discharge summary and follow-up instructions.\n\nWishing you a speedy recovery!',
    variables: ['patientName', 'admissionDate', 'dischargeDate', 'department', 'doctorName'],
    isActive: true,
  },
];

// ============================================
// UNIFIED COMMUNICATION SERVICE
// ============================================
export const communicationService = {
  async send(
    type: CommunicationType,
    recipient: { name: string; phone?: string; email?: string },
    content: { subject?: string; message: string; attachments?: string[] }
  ): Promise<CommunicationLog> {
    const log: CommunicationLog = {
      id: `COMM_${Date.now()}`,
      type,
      recipientId: '',
      recipientName: recipient.name,
      recipientContact: type === 'email' ? recipient.email! : recipient.phone!,
      subject: content.subject,
      message: content.message,
      status: 'pending',
    };

    try {
      let result;
      switch (type) {
        case 'sms':
          result = await smsService.send(recipient.phone!, content.message);
          break;
        case 'email':
          result = await emailService.send(recipient.email!, content.subject!, content.message, content.attachments);
          break;
        case 'whatsapp':
          result = await whatsappService.sendText(recipient.phone!, content.message);
          break;
        default:
          throw new Error('Unsupported communication type');
      }

      log.status = result.success ? 'sent' : 'failed';
      log.sentAt = new Date().toISOString();
    } catch (error) {
      log.status = 'failed';
      log.failureReason = error instanceof Error ? error.message : 'Unknown error';
    }

    return log;
  },

  async sendFromTemplate(
    templateId: string,
    recipient: { name: string; phone?: string; email?: string },
    variables: Record<string, string>
  ): Promise<CommunicationLog> {
    const template = defaultTemplates.find(t => t.id === templateId);
    if (!template) {
      throw new Error('Template not found');
    }

    let message = template.content;
    Object.entries(variables).forEach(([key, value]) => {
      message = message.replace(new RegExp(`{{${key}}}`, 'g'), value);
    });

    return this.send(template.type, recipient, {
      subject: template.subject?.replace(/{{(\w+)}}/g, (_, key) => variables[key] || ''),
      message,
    });
  },

  async sendAppointmentReminder(
    patient: { name: string; phone: string; email: string },
    appointment: { doctorName: string; date: string; time: string; department: string }
  ): Promise<{ sms: CommunicationLog; whatsapp: CommunicationLog }> {
    const variables = {
      patientName: patient.name,
      doctorName: appointment.doctorName,
      date: appointment.date,
      time: appointment.time,
      department: appointment.department,
    };

    const [sms, whatsapp] = await Promise.all([
      this.sendFromTemplate('apt_reminder', patient, variables),
      this.sendFromTemplate('apt_confirmation', patient, variables),
    ]);

    return { sms, whatsapp };
  },

  async sendLabReportNotification(
    patient: { name: string; phone: string; email: string },
    testName: string,
    _reportUrl?: string
  ): Promise<CommunicationLog> {
    return this.sendFromTemplate('lab_report_ready', patient, {
      patientName: patient.name,
      testName,
    });
  },

  async sendBillNotification(
    patient: { name: string; phone: string; email: string },
    bill: { billNumber: string; amount: number; paymentLink: string }
  ): Promise<CommunicationLog> {
    return this.sendFromTemplate('bill_generated', patient, {
      patientName: patient.name,
      billNumber: bill.billNumber,
      amount: bill.amount.toString(),
      paymentLink: bill.paymentLink,
    });
  },

  async sendPaymentConfirmation(
    patient: { name: string; phone: string },
    payment: { amount: number; transactionId: string; billNumber: string }
  ): Promise<CommunicationLog> {
    return this.sendFromTemplate('payment_received', patient, {
      patientName: patient.name,
      amount: payment.amount.toString(),
      transactionId: payment.transactionId,
      billNumber: payment.billNumber,
    });
  },

  getTemplates(): CommunicationTemplate[] {
    return defaultTemplates;
  },

  getTemplatesByCategory(category: CommunicationTemplate['category']): CommunicationTemplate[] {
    return defaultTemplates.filter(t => t.category === category);
  },
};

export default communicationService;
