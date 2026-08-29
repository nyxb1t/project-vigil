'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ShieldAlert,
  ShieldCheck,
  Building2,
  User,
  CreditCard,
  Phone,
  MapPin,
  FileText,
  AlertTriangle,
  Send,
  CheckCircle2,
  ArrowRight,
  RefreshCw,
  Lock,
  Radio,
  ExternalLink,
  QrCode,
  Printer,
  Copy,
  Check,
} from 'lucide-react';
import { useNotifications } from '@/context/NotificationContext';
import { registerComplaint } from '@/lib/api';

const CRIME_CATEGORIES = [
  'Investment Task Fraud / Layered Mule Siphoning',
  'Digital Arrest / Impersonation Scam',
  'UPI Phishing / QR Code Payment Scam',
  'Part-Time Job / Telegram Task Fraud',
  'Aadhaar AEPS / Biometric Cloning Fraud',
  'Illegal Loan App Harassment & Extortion',
  'SIM Swap / OTP Interception Scam',
  'KYC Update / Banking Malware Phishing',
  'Sextortion / Video Call Blackmail',
  'Online Marketplace / Fake Seller Fraud',
];

const STATES = [
  'West Bengal',
  'Odisha',
  'Delhi',
  'Maharashtra',
  'Karnataka',
  'Telangana',
  'Uttar Pradesh',
  'Bihar',
  'Jharkhand',
  'Rajasthan',
  'Tamil Nadu',
  'Gujarat',
];

export default function NcrpComplaintPage() {
  const router = useRouter();
  const { addToast } = useNotifications();

  // Form State
  const [formData, setFormData] = useState({
    victimName: 'Prateek Sharma',
    victimPhone: '9845123490',
    victimEmail: 'prateek.sharma@example.com',
    victimCity: 'Kolkata',
    victimDistrict: 'Kolkata',
    victimState: 'West Bengal',
    victimBank: 'HDFC Bank',
    victimAccount: 'XXXX-4821',

    crimeCategory: CRIME_CATEGORIES[0],
    amount: 145000,
    incidentDate: new Date().toISOString().slice(0, 16),
    utrNumber: `UTR${Date.now().toString().slice(-8)}`,
    description:
      'Victim was lured via a Telegram channel promising high daily returns on rating investment tasks. After initial small payouts, a total of ₹1,45,000 was transferred across suspect bank accounts. The platform then demanded additional deposits before locking the user account.',

    suspectAccount: 'XXXX-1934',
    suspectBank: 'State Bank of India',
    suspectIfsc: 'SBIN0001842',
    suspectUpi: 'invest.payout.92@oksbi',
  });

  const [submitting, setSubmitting] = useState(false);
  const [submissionStep, setSubmissionStep] = useState(0);
  const [createdCase, setCreatedCase] = useState<any | null>(null);
  const [copiedTicket, setCopiedTicket] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmissionStep(1);

    try {
      // Step simulation for realistic feel
      setTimeout(() => setSubmissionStep(2), 500);
      setTimeout(() => setSubmissionStep(3), 1100);

      const result = await registerComplaint({
        victimName: formData.victimName,
        victimPhone: formData.victimPhone,
        victimCity: formData.victimCity,
        victimDistrict: formData.victimDistrict,
        victimState: formData.victimState,
        victimBank: formData.victimBank,
        victimAccount: formData.victimAccount,

        amount: Number(formData.amount),
        category: formData.crimeCategory,
        description: formData.description,
        utrNumber: formData.utrNumber,

        suspectAccount: formData.suspectAccount,
        suspectBank: formData.suspectBank,
        suspectIfsc: formData.suspectIfsc,
        suspectUpi: formData.suspectUpi,
      });

      setTimeout(() => {
        setCreatedCase(result);
        setSubmitting(false);
        setSubmissionStep(0);

        addToast({
          title: '✅ 1930 / NCRP Complaint Registered',
          message: `Ticket ${result.ticketId || result.complaintId} submitted to I4C intelligence triage queue.`,
          type: 'success',
        });
      }, 1600);
    } catch (err: any) {
      setSubmitting(false);
      setSubmissionStep(0);
      addToast({
        title: 'Submission Error',
        message: 'Could not connect to NCRP gateway. Please try again.',
        type: 'ERROR',
      });
    }
  };

  const handleCopyTicket = (id: string) => {
    navigator.clipboard.writeText(id);
    setCopiedTicket(true);
    setTimeout(() => setCopiedTicket(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#070a10] text-slate-100 py-8 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* NCRP Official Portal Header Banner */}
        <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-cyan-950 border border-slate-800 p-6 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative z-10">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-cyan-950/80 border border-cyan-500/50 flex items-center justify-center text-cyan-400 shadow-lg shadow-cyan-950/50">
                <ShieldAlert className="w-8 h-8" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold tracking-widest text-cyan-400 uppercase">
                    National Cyber Crime Reporting Portal (NCRP)
                  </span>
                  <span className="px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 text-[10px] font-mono border border-emerald-500/30">
                    CFCFRMS 1930
                  </span>
                </div>
                <h1 className="text-xl sm:text-2xl font-bold text-slate-100 mt-1">
                  Citizen Financial Cyber Fraud Complaint Filing
                </h1>
                <p className="text-xs text-slate-400 mt-0.5">
                  Citizen-to-LEA Direct Gateway • Rapid 1930 Account Freeze & AI Trail Siphoning Intercept
                </p>
              </div>
            </div>

            <Link
              href="/cases"
              className="px-3.5 py-2 rounded-lg bg-slate-800/90 hover:bg-slate-750 border border-slate-700 text-xs font-mono font-semibold text-cyan-300 transition-all flex items-center gap-2 flex-shrink-0"
            >
              <span>VIGIL LEA Dashboard</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Informational Alert Box */}
        <div className="rounded-xl bg-amber-950/30 border border-amber-500/40 p-4 flex items-start gap-3 text-xs text-amber-200">
          <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <span className="font-bold text-amber-300">Important Advisory for Cybercrime Fund Recovery:</span>
            <p className="text-slate-300 text-[11px] leading-relaxed">
              Complaints registered within the first <strong>2 to 4 hours</strong> of fraudulent debits allow VIGIL’s predictive layer to forecast mule withdrawal zones and place proactive debit liens before money leaves the banking switch.
            </p>
          </div>
        </div>

        {/* Complaint Registration Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Section 1: Victim / Complainant Identity */}
          <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-6 space-y-4 shadow-xl">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
              <User className="w-4 h-4 text-cyan-400" />
              <h2 className="text-sm font-bold font-mono uppercase tracking-wider text-slate-200">
                1. Victim / Complainant Details
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs font-mono">
              <div>
                <label className="text-slate-400 block mb-1">Full Legal Name *</label>
                <input
                  type="text"
                  name="victimName"
                  value={formData.victimName}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-cyan-500 font-sans text-xs"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Registered Mobile Number *</label>
                <input
                  type="tel"
                  name="victimPhone"
                  value={formData.victimPhone}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-cyan-500 font-mono text-xs"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Email Address</label>
                <input
                  type="email"
                  name="victimEmail"
                  value={formData.victimEmail}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-cyan-500 font-sans text-xs"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">City / District *</label>
                <input
                  type="text"
                  name="victimCity"
                  value={formData.victimCity}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-cyan-500 font-sans text-xs"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">State / UT *</label>
                <select
                  name="victimState"
                  value={formData.victimState}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-cyan-500 font-sans text-xs"
                >
                  {STATES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Victim Bank & Account *</label>
                <input
                  type="text"
                  name="victimBank"
                  value={formData.victimBank}
                  onChange={handleChange}
                  placeholder="e.g. HDFC Bank (XXXX-4821)"
                  required
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-cyan-500 font-sans text-xs"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Cyber Fraud Incident & Transaction Telemetry */}
          <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-6 space-y-4 shadow-xl">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
              <CreditCard className="w-4 h-4 text-cyan-400" />
              <h2 className="text-sm font-bold font-mono uppercase tracking-wider text-slate-200">
                2. Fraud Incident & Disputed Transaction
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs font-mono">
              <div className="sm:col-span-2">
                <label className="text-slate-400 block mb-1">Incident Category *</label>
                <select
                  name="crimeCategory"
                  value={formData.crimeCategory}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-cyan-500 font-sans text-xs"
                >
                  {CRIME_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Total Amount Defrauded (₹) *</label>
                <input
                  type="number"
                  name="amount"
                  value={formData.amount}
                  onChange={handleChange}
                  min={100}
                  required
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-red-500/40 text-red-400 font-bold focus:outline-none focus:border-red-400 font-mono text-sm"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Incident Date & Time *</label>
                <input
                  type="datetime-local"
                  name="incidentDate"
                  value={formData.incidentDate}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-cyan-500 font-mono text-xs"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-slate-400 block mb-1">Transaction Ref / UTR / IMPS RRN Number *</label>
                <input
                  type="text"
                  name="utrNumber"
                  value={formData.utrNumber}
                  onChange={handleChange}
                  required
                  placeholder="e.g. UTR2026082989421"
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-cyan-500 font-mono text-xs"
                />
              </div>

              <div className="sm:col-span-3">
                <label className="text-slate-400 block mb-1">Incident Modus Operandi & Summary *</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={3}
                  required
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-cyan-500 font-sans text-xs leading-relaxed"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Suspect / Beneficiary Mule Details */}
          <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-6 space-y-4 shadow-xl">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
              <ShieldAlert className="w-4 h-4 text-red-400" />
              <h2 className="text-sm font-bold font-mono uppercase tracking-wider text-slate-200">
                3. Suspect Beneficiary Mule Details (First Hop)
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs font-mono">
              <div>
                <label className="text-slate-400 block mb-1">Suspect Account Number *</label>
                <input
                  type="text"
                  name="suspectAccount"
                  value={formData.suspectAccount}
                  onChange={handleChange}
                  required
                  placeholder="e.g. XXXX-1934"
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-cyan-500 font-mono text-xs"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Suspect Bank *</label>
                <input
                  type="text"
                  name="suspectBank"
                  value={formData.suspectBank}
                  onChange={handleChange}
                  required
                  placeholder="e.g. State Bank of India"
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-cyan-500 font-sans text-xs"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Suspect Bank IFSC</label>
                <input
                  type="text"
                  name="suspectIfsc"
                  value={formData.suspectIfsc}
                  onChange={handleChange}
                  placeholder="e.g. SBIN0001842"
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-cyan-500 font-mono text-xs"
                />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Suspect UPI VPA</label>
                <input
                  type="text"
                  name="suspectUpi"
                  value={formData.suspectUpi}
                  onChange={handleChange}
                  placeholder="e.g. pay.mule@oksbi"
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-100 focus:outline-none focus:border-cyan-500 font-mono text-xs"
                />
              </div>
            </div>
          </div>

          {/* Submission Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white font-mono font-bold text-sm tracking-wide shadow-xl shadow-cyan-950/60 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  <span>
                    {submissionStep === 1 && 'Transmitting to 1930 / NCRP Gateway...'}
                    {submissionStep === 2 && 'Executing XGBoost Risk & Spatial Destination Forecasting...'}
                    {submissionStep === 3 && 'Synthesizing Multi-Hop Money Flow Topology...'}
                  </span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>SUBMIT COMPLAINT TO NCRP (1930) & INITIATE AI TRIAGE</span>
                </>
              )}
            </button>
          </div>
        </form>

        {/* Submission Success Modal / Receipt Card */}
        {createdCase && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="max-w-2xl w-full bg-slate-900 border border-slate-700 rounded-2xl p-6 space-y-5 shadow-2xl animate-in fade-in zoom-in duration-200">
              {/* Header */}
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-emerald-950/80 border border-emerald-500/50 flex items-center justify-center text-emerald-400">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono text-emerald-400 font-bold uppercase tracking-wider block">
                      NCRP Acknowledgement Slip
                    </span>
                    <h3 className="text-lg font-bold text-slate-100 font-mono">
                      Complaint Registered Successfully
                    </h3>
                  </div>
                </div>

                <div className="px-2.5 py-1 rounded bg-slate-950 border border-slate-800 text-[11px] font-mono text-cyan-300">
                  STATUS: QUEUED_AI_TRIAGE
                </div>
              </div>

              {/* Ticket Key Data Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs">
                <div>
                  <span className="text-slate-500 text-[10px] block">NCRP COMPLAINT ID</span>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="font-bold text-cyan-300 text-sm">{createdCase.complaintId}</span>
                    <button
                      onClick={() => handleCopyTicket(createdCase.complaintId)}
                      className="text-slate-400 hover:text-slate-200"
                      title="Copy Complaint ID"
                    >
                      {copiedTicket ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div>
                  <span className="text-slate-500 text-[10px] block">CFCFRMS 1930 TICKET ID</span>
                  <span className="font-bold text-slate-200 text-sm">{createdCase.ticketId}</span>
                </div>

                <div>
                  <span className="text-slate-500 text-[10px] block">DEFRAUDED AMOUNT</span>
                  <span className="font-bold text-red-400 text-sm">₹{Number(formData.amount).toLocaleString('en-IN')}</span>
                </div>

                <div>
                  <span className="text-slate-500 text-[10px] block">PREDICTED CASHOUT ZONE</span>
                  <span className="font-bold text-amber-400 text-sm">
                    {createdCase.case?.prediction?.predicted_district || 'North 24 Parganas'}
                  </span>
                </div>
              </div>

              {/* AI Real-time Siphoning Notification */}
              <div className="p-3.5 rounded-xl bg-cyan-950/30 border border-cyan-500/30 text-xs font-mono text-cyan-200 space-y-1">
                <div className="flex items-center gap-2 font-bold text-cyan-300">
                  <Radio className="w-4 h-4 animate-pulse" />
                  <span>VIGIL Automated Multi-Hop Graph Constructed</span>
                </div>
                <p className="text-slate-300 text-[11px]">
                  Suspect beneficiary identified. Layer 1 → Layer 2 splitting vector generated. Case is now active in the investigator decision workbench for 1930 debit lien execution.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
                <Link
                  href={`/cases/${createdCase.complaintId}`}
                  className="w-full sm:flex-1 py-3 px-4 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-mono font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-lg shadow-cyan-950/50"
                >
                  <span>OPEN IN VIGIL FORENSIC WORKBENCH</span>
                  <ExternalLink className="w-4 h-4" />
                </Link>

                <Link
                  href="/cases"
                  className="w-full sm:flex-1 py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-mono text-xs flex items-center justify-center gap-2 transition-all"
                >
                  <span>VIEW IN LIVE CASE FEED</span>
                </Link>

                <button
                  onClick={() => setCreatedCase(null)}
                  className="py-3 px-4 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-400 text-xs font-mono"
                >
                  Close Slip
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
