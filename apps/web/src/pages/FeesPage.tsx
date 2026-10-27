import React, { useState, useEffect } from "react";
import {
  CreditCard,
  Plus,
  Search,
  Filter,
  Printer,
  CheckCircle2,
  AlertCircle,
  FileText,
  DollarSign,
  X,
  Receipt,
} from "lucide-react";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { PaymentMethod } from "../../../../packages/shared-types";

export const FeesPage: React.FC = () => {
  const { hasPermission } = useAuth();
  const [invoices, setInvoices] = useState<any[]>([]);
  const [heads, setHeads] = useState<any[]>([]);
  const [defaulters, setDefaulters] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<
    "invoices" | "defaulters" | "heads"
  >("invoices");

  // Collect Payment Modal state
  const [paymentModalOpen, setPaymentModalOpen] = useState<boolean>(false);
  const [selectedInvoice, setSelectedInvoice] = useState<any | null>(null);
  const [paymentAmount, setPaymentAmount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("CASH");
  const [referenceNo, setReferenceNo] = useState<string>("");
  const [paymentRemarks, setPaymentRemarks] = useState<string>("");
  const [submittingPayment, setSubmittingPayment] = useState<boolean>(false);
  const [paymentError, setPaymentError] = useState<string>("");

  // Printable Receipt View Modal state
  const [receiptData, setReceiptData] = useState<any | null>(null);

  const fetchFeeData = async () => {
    setLoading(true);
    try {
      const [invRes, headsRes, defRes] = await Promise.all([
        api.get("/fees/invoices"),
        api.get("/fees/heads"),
        api.get("/fees/defaulters"),
      ]);
      setInvoices(invRes || []);
      setHeads(headsRes || []);
      setDefaulters(defRes || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeeData();
  }, []);

  const openPaymentModal = (invoice: any) => {
    setSelectedInvoice(invoice);
    setPaymentAmount(parseFloat(invoice.balance_amount));
    setPaymentMethod("CASH");
    setReferenceNo("");
    setPaymentRemarks("");
    setPaymentError("");
    setPaymentModalOpen(true);
  };

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInvoice) return;
    setSubmittingPayment(true);
    setPaymentError("");

    try {
      const res = await api.post("/fees/payments", {
        invoiceId: selectedInvoice.id,
        amount: Number(paymentAmount),
        paymentMethod,
        referenceNo: referenceNo || undefined,
        remarks: paymentRemarks || undefined,
      });

      setPaymentModalOpen(false);
      // Fetch full printable receipt
      const rec = await api.get(`/fees/receipts/${res.receipt_no}`);
      setReceiptData(rec);
      fetchFeeData();
    } catch (err: any) {
      setPaymentError(err.message || "Payment processing failed");
    } finally {
      setSubmittingPayment(false);
    }
  };

  const handlePrintReceipt = (receiptId: string) => {
    api
      .get(`/fees/receipts/${receiptId}`)
      .then((data) => {
        setReceiptData(data);
      })
      .catch(console.error);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-stone-900">
            Fee & Financial Administration
          </h1>
          <p className="text-xs text-stone-500 mt-0.5">
            Manage fee heads, student obligations, collections, ledgers, and
            official receipts.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-[#EFE7DA] bg-[#FAF5EE]/60 px-6 gap-6 text-xs font-bold text-stone-500 rounded-2xl">
        <button
          onClick={() => setActiveTab("invoices")}
          className={`py-3.5 border-b-2 transition-all ${activeTab === "invoices" ? "border-brand-500 text-brand-600" : "border-transparent hover:text-stone-800"}`}
        >
          Student Invoices & Receivables ({invoices.length})
        </button>
        <button
          onClick={() => setActiveTab("defaulters")}
          className={`py-3.5 border-b-2 transition-all ${activeTab === "defaulters" ? "border-brand-500 text-brand-600" : "border-transparent hover:text-stone-800"}`}
        >
          Defaulter Tracking ({defaulters.length})
        </button>
        <button
          onClick={() => setActiveTab("heads")}
          className={`py-3.5 border-b-2 transition-all ${activeTab === "heads" ? "border-brand-500 text-brand-600" : "border-transparent hover:text-stone-800"}`}
        >
          Configured Fee Heads ({heads.length})
        </button>
      </div>

      {/* Invoices Tab */}
      {activeTab === "invoices" && (
        <div className="card-warm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#EFE7DA] bg-[#FAF5EE]/60 text-[11px] font-bold uppercase tracking-wider text-stone-500">
                  <th className="py-3.5 px-6">Invoice #</th>
                  <th className="py-3.5 px-4">Student</th>
                  <th className="py-3.5 px-4">Fee Head</th>
                  <th className="py-3.5 px-4">Net Due</th>
                  <th className="py-3.5 px-4">Paid</th>
                  <th className="py-3.5 px-4">Remaining Balance</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3EBE0] text-xs">
                {loading ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="text-center py-12 text-stone-400"
                    >
                      Loading invoice registers...
                    </td>
                  </tr>
                ) : (
                  invoices.map((inv) => (
                    <tr
                      key={inv.id}
                      className="hover:bg-[#FAF6F0]/60 transition-colors"
                    >
                      <td className="py-3.5 px-6 font-mono font-bold text-stone-700">
                        {inv.invoice_no}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-stone-900">
                          {inv.student_name}
                        </div>
                        <div className="text-[10px] text-stone-400">
                          {inv.class_name} - {inv.section_name} (
                          {inv.admission_no})
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-medium text-stone-700">
                        {inv.fee_head_name}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-stone-900">
                        ${parseFloat(inv.net_amount).toFixed(2)}
                      </td>
                      <td className="py-3.5 px-4 text-emerald-700 font-semibold">
                        ${parseFloat(inv.paid_amount).toFixed(2)}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`font-bold ${parseFloat(inv.balance_amount) > 0 ? "text-rose-600" : "text-stone-400"}`}
                        >
                          ${parseFloat(inv.balance_amount).toFixed(2)}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            inv.status === "PAID"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {inv.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-6 text-right">
                        {parseFloat(inv.balance_amount) > 0 &&
                        hasPermission("fee.collect") ? (
                          <button
                            onClick={() => openPaymentModal(inv)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-brand-500 hover:bg-brand-600 text-white font-semibold text-xs transition-colors shadow-xs"
                          >
                            <DollarSign className="w-3.5 h-3.5" />
                            <span>Collect</span>
                          </button>
                        ) : (
                          <span className="text-stone-400 text-xs font-semibold">
                            Settled
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Defaulters Tab */}
      {activeTab === "defaulters" && (
        <div className="card-warm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#EFE7DA] bg-[#FAF5EE]/60 text-[11px] font-bold uppercase tracking-wider text-stone-500">
                  <th className="py-3.5 px-6">Student</th>
                  <th className="py-3.5 px-4">Class</th>
                  <th className="py-3.5 px-4">Pending Invoices</th>
                  <th className="py-3.5 px-4">Outstanding Balance</th>
                  <th className="py-3.5 px-4">Primary Guardian</th>
                  <th className="py-3.5 px-6 text-right">Emergency Contact</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3EBE0] text-xs">
                {defaulters.map((d) => (
                  <tr
                    key={d.student_id}
                    className="hover:bg-[#FAF6F0]/60 transition-colors"
                  >
                    <td className="py-3.5 px-6 font-semibold text-stone-900">
                      <div>{d.student_name}</div>
                      <div className="text-[10px] text-stone-400 font-mono">
                        {d.admission_no}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-stone-600">
                      {d.class_name} - {d.section_name}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-stone-700">
                      {d.pending_invoices_count} obligation(s)
                    </td>
                    <td className="py-3.5 px-4 font-black text-rose-600">
                      ${parseFloat(d.total_due).toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 text-stone-800 font-medium">
                      {d.guardian_first_name
                        ? `${d.guardian_first_name} ${d.guardian_last_name}`
                        : "Not linked"}
                    </td>
                    <td className="py-3.5 px-6 text-right font-mono text-stone-600">
                      {d.guardian_phone || "N/A"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Heads Tab */}
      {activeTab === "heads" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {heads.map((h) => (
            <div key={h.id} className="card-warm p-5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider bg-brand-50 text-brand-700 px-2 py-0.5 rounded">
                  {h.frequency}
                </span>
                <span className="font-mono text-xs text-stone-400">
                  {h.code}
                </span>
              </div>
              <h3 className="font-bold text-stone-900 text-sm mt-2">
                {h.name}
              </h3>
              <p className="text-xs text-stone-500 mt-1 line-clamp-2">
                {h.description || "Standard institutional obligation"}
              </p>
              <div className="mt-4 pt-3 border-t border-[#EFE7DA] flex items-center justify-between">
                <span className="text-xs text-stone-400 font-medium">
                  Base Amount
                </span>
                <span className="text-base font-black text-stone-900">
                  ${parseFloat(h.amount).toFixed(2)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Collect Payment Modal */}
      {paymentModalOpen && selectedInvoice && (
        <div className="fixed inset-0 bg-stone-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-[#EAE0D2]">
            <div className="flex items-center justify-between pb-4 border-b border-[#EFE7DA]">
              <div className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-brand-500" />
                <h2 className="text-lg font-bold text-stone-900">
                  Record Fee Payment
                </h2>
              </div>
              <button
                onClick={() => setPaymentModalOpen(false)}
                className="text-stone-400 hover:text-stone-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {paymentError && (
              <div className="mt-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl">
                {paymentError}
              </div>
            )}

            <form
              onSubmit={handleRecordPayment}
              className="mt-4 space-y-4 text-xs"
            >
              <div className="p-3 bg-[#FAF6F0] rounded-xl border border-[#EFE7DA] space-y-1">
                <div className="text-stone-500">
                  Student:{" "}
                  <strong className="text-stone-900">
                    {selectedInvoice.student_name}
                  </strong>
                </div>
                <div className="text-stone-500">
                  Invoice:{" "}
                  <strong className="text-stone-900">
                    {selectedInvoice.invoice_no}
                  </strong>{" "}
                  ({selectedInvoice.fee_head_name})
                </div>
                <div className="text-stone-500">
                  Remaining Balance:{" "}
                  <strong className="text-rose-600">
                    ${parseFloat(selectedInvoice.balance_amount).toFixed(2)}
                  </strong>
                </div>
              </div>

              <div>
                <label className="font-semibold text-stone-700 block mb-1">
                  Payment Amount ($ USD) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  max={selectedInvoice.balance_amount}
                  required
                  value={paymentAmount}
                  onChange={(e) =>
                    setPaymentAmount(parseFloat(e.target.value) || 0)
                  }
                  className="w-full bg-[#FAF7F2] border border-[#EBE1D2] rounded-xl px-3 py-2 text-stone-900 text-sm font-bold focus:outline-none focus:border-brand-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-stone-700 block mb-1">
                    Payment Method *
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) =>
                      setPaymentMethod(e.target.value as PaymentMethod)
                    }
                    className="w-full bg-[#FAF7F2] border border-[#EBE1D2] rounded-xl px-3 py-2 text-stone-900 focus:outline-none"
                  >
                    <option value="CASH">Cash</option>
                    <option value="ONLINE">Online Portal</option>
                    <option value="CHEQUE">Cheque</option>
                    <option value="CARD">Debit / Credit Card</option>
                    <option value="DEMAND_DRAFT">Demand Draft</option>
                  </select>
                </div>
                <div>
                  <label className="font-semibold text-stone-700 block mb-1">
                    Transaction / Cheque Ref
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. TXN_881920"
                    value={referenceNo}
                    onChange={(e) => setReferenceNo(e.target.value)}
                    className="w-full bg-[#FAF7F2] border border-[#EBE1D2] rounded-xl px-3 py-2 text-stone-900 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-stone-700 block mb-1">
                  Remarks
                </label>
                <input
                  type="text"
                  placeholder="Optional notes or receipt memo"
                  value={paymentRemarks}
                  onChange={(e) => setPaymentRemarks(e.target.value)}
                  className="w-full bg-[#FAF7F2] border border-[#EBE1D2] rounded-xl px-3 py-2 text-stone-900 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#EFE7DA]">
                <button
                  type="button"
                  onClick={() => setPaymentModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-stone-200 text-stone-700 font-semibold text-xs hover:bg-stone-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingPayment}
                  className="px-4 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-semibold text-xs transition-colors shadow-sm"
                >
                  {submittingPayment
                    ? "Processing..."
                    : "Confirm & Generate Receipt"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Official Printable Receipt Modal */}
      {receiptData && (
        <div className="fixed inset-0 bg-stone-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-xl w-full p-8 shadow-2xl border border-[#EAE0D2] relative">
            <button
              onClick={() => setReceiptData(null)}
              className="absolute right-6 top-6 text-stone-400 hover:text-stone-600"
            >
              <X className="w-5 h-5" />
            </button>

            {/* School Receipt Header */}
            <div className="text-center pb-6 border-b border-[#EFE7DA]">
              <div className="w-12 h-12 rounded-2xl bg-brand-500 text-white font-bold flex items-center justify-center mx-auto mb-2 shadow-md">
                <Receipt className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-black text-stone-900 tracking-tight">
                {receiptData.school_name}
              </h2>
              <div className="text-xs text-stone-500">
                {receiptData.school_address} • Tel: {receiptData.school_phone}
              </div>
              <div className="inline-block mt-3 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-[11px] uppercase tracking-wider">
                Official Fee Receipt
              </div>
            </div>

            {/* Receipt Meta */}
            <div className="py-4 border-b border-[#EFE7DA] grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-stone-400 block font-semibold">
                  Receipt Number
                </span>
                <span className="font-mono font-bold text-stone-900">
                  {receiptData.receipt_no}
                </span>
              </div>
              <div>
                <span className="text-stone-400 block font-semibold">
                  Date & Time
                </span>
                <span className="font-semibold text-stone-900">
                  {receiptData.payment_date}
                </span>
              </div>
              <div>
                <span className="text-stone-400 block font-semibold">
                  Student Name
                </span>
                <span className="font-bold text-stone-900">
                  {receiptData.student_name}
                </span>
                <span className="text-stone-500 block text-[11px]">
                  ({receiptData.class_name} - {receiptData.section_name})
                </span>
              </div>
              <div>
                <span className="text-stone-400 block font-semibold">
                  Admission Number
                </span>
                <span className="font-mono text-stone-900">
                  {receiptData.admission_no}
                </span>
              </div>
            </div>

            {/* Financial Breakdown */}
            <div className="py-4 border-b border-[#EFE7DA] space-y-2 text-xs">
              <div className="flex justify-between py-1 text-stone-600">
                <span>Fee Description:</span>
                <span className="font-semibold text-stone-900">
                  {receiptData.fee_head_name}
                </span>
              </div>
              <div className="flex justify-between py-1 text-stone-600">
                <span>Payment Mode:</span>
                <span className="font-semibold text-stone-900">
                  {receiptData.payment_method}{" "}
                  {receiptData.reference_no
                    ? `(${receiptData.reference_no})`
                    : ""}
                </span>
              </div>
              <div className="flex justify-between py-1 text-stone-600">
                <span>Total Net Obligation:</span>
                <span className="font-semibold text-stone-900">
                  ${parseFloat(receiptData.net_amount).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between py-2 text-sm font-black text-stone-900 border-t border-stone-100">
                <span>Amount Paid:</span>
                <span className="text-emerald-600">
                  ${parseFloat(receiptData.amount).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between py-1 text-stone-600">
                <span>Remaining Account Balance:</span>
                <span className="font-bold text-stone-900">
                  ${parseFloat(receiptData.remaining_balance).toFixed(2)}
                </span>
              </div>
            </div>

            <div className="pt-4 flex items-center justify-between text-[11px] text-stone-400">
              <span>
                Cashier / Authorized:{" "}
                {receiptData.cashier_name || "Accounts Office"}
              </span>
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-semibold text-xs"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Receipt</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
