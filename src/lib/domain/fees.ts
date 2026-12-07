import type {
  FeeInstallmentRecord,
  FeeStatus,
  FeeTransactionRecord,
  InstallmentStatus,
} from '@/types/database';

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number.isFinite(amount) ? amount : 0);
}

/**
 * Core formula:
 * Remaining Fees = Total Fees - Verified Payments - Approved Adjustments
 * Failed, pending, and authorized transactions are NEVER counted as verified payments.
 */
export function sumVerifiedPayments(transactions: Pick<FeeTransactionRecord, 'amount' | 'status' | 'transaction_type'>[]): number {
  let verified = 0;
  let refunded = 0;

  for (const tx of transactions) {
    if (tx.status !== 'verified') continue;
    if (tx.transaction_type === 'payment') {
      verified += Number(tx.amount);
    } else if (tx.transaction_type === 'refund') {
      refunded += Number(tx.amount);
    }
  }

  return Math.max(0, Math.round((verified - refunded) * 100) / 100);
}

export function calculateRemainingFees(
  totalFees: number,
  verifiedPayments: number,
  approvedAdjustments = 0
): number {
  const remaining = Number(totalFees) - Number(verifiedPayments) - Number(approvedAdjustments);
  return Math.max(0, Math.round(remaining * 100) / 100);
}

export function computeFeeStatus(params: {
  totalFees: number;
  verifiedPayments: number;
  approvedAdjustments?: number;
  nextDueDate?: string | null;
  installments?: Pick<FeeInstallmentRecord, 'status' | 'due_date' | 'amount' | 'paid_amount'>[];
  todayISO?: string;
}): FeeStatus {
  const today = params.todayISO ?? new Date().toISOString().slice(0, 10);
  const remaining = calculateRemainingFees(
    params.totalFees,
    params.verifiedPayments,
    params.approvedAdjustments ?? 0
  );

  if (remaining <= 0) {
    return 'paid';
  }

  const hasOverdueInstallment = (params.installments ?? []).some(
    (inst) => inst.paid_amount < inst.amount && inst.due_date < today
  );

  if (hasOverdueInstallment || (params.nextDueDate && params.nextDueDate < today)) {
    return 'overdue';
  }

  if (params.verifiedPayments > 0 || (params.approvedAdjustments ?? 0) > 0) {
    return 'partially_paid';
  }

  return 'unpaid';
}

export function allocateInstallments<T extends Pick<FeeInstallmentRecord, 'installment_number' | 'amount' | 'due_date'>>(
  installments: T[],
  totalCredits: number,
  todayISO?: string
): Array<T & { paid_amount: number; status: InstallmentStatus }> {
  const today = todayISO ?? new Date().toISOString().slice(0, 10);
  const sorted = [...installments].sort((a, b) => a.installment_number - b.installment_number);
  let pool = Math.max(0, Number(totalCredits));

  return sorted.map((inst) => {
    const paid = Math.min(inst.amount, pool);
    pool = Math.max(0, pool - paid);

    let status: InstallmentStatus;
    if (paid >= inst.amount) {
      status = 'paid';
    } else if (inst.due_date < today) {
      status = 'overdue';
    } else if (paid > 0) {
      status = 'partial';
    } else {
      status = 'pending';
    }

    return {
      ...inst,
      paid_amount: Math.round(paid * 100) / 100,
      status,
    };
  });
}

export function validatePaymentAmount(params: {
  requestedAmount: number;
  remainingFees: number;
  allowPartialPayment: boolean;
  minPartialAmount: number;
}): { valid: true } | { valid: false; error: string } {
  const amount = Math.round(Number(params.requestedAmount) * 100) / 100;
  const remaining = Math.round(Number(params.remainingFees) * 100) / 100;

  if (!Number.isFinite(amount) || amount <= 0) {
    return { valid: false, error: 'Payment amount must be greater than zero.' };
  }

  if (remaining <= 0) {
    return { valid: false, error: 'No outstanding fees remain for this account.' };
  }

  if (amount > remaining) {
    return {
      valid: false,
      error: `Payment amount cannot exceed the remaining balance of ${formatINR(remaining)}.`,
    };
  }

  if (!params.allowPartialPayment && amount < remaining) {
    return {
      valid: false,
      error: `Partial payments are not enabled for this fee plan. Please pay the full remaining amount of ${formatINR(remaining)}.`,
    };
  }

  const effectiveMin = Math.min(params.minPartialAmount, remaining);
  if (params.allowPartialPayment && amount < effectiveMin) {
    return {
      valid: false,
      error: `Minimum online installment payment is ${formatINR(effectiveMin)}.`,
    };
  }

  return { valid: true };
}

export const FEE_STATUS_LABELS: Record<FeeStatus, { label: string; badgeClass: string }> = {
  paid: {
    label: 'Paid',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  partially_paid: {
    label: 'Partially Paid',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  unpaid: {
    label: 'Unpaid',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-300',
  },
  overdue: {
    label: 'Overdue',
    badgeClass: 'bg-red-50 text-red-700 border-red-200',
  },
};
