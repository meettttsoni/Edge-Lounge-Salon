'use client';

import React, { useState } from 'react';
import { Check, Copy, Gift, MessageCircle } from 'lucide-react';
import LumiereLogo from '@/components/ui/LumiereLogo';
import { ScrollReveal } from '@/components/ui/MotionEffects';
import { formatINR } from '@/lib/utils';

const AMOUNTS = [2500, 5000, 10000, 20000];

export default function GiftVoucherSection() {
  const [amount, setAmount] = useState(5000);
  const [recipient, setRecipient] = useState('Aarohi Mehta');
  const [note, setNote] = useState('For a calm afternoon of hair & skin indulgence.');
  const [copied, setCopied] = useState(false);

  const voucherText = `EDGE - The Lounge Salon Gift Voucher\nFor: ${recipient || 'Someone Special'}\nValue: ${formatINR(amount)}\nMessage: "${note}"\nRedeem across Bodakdev, Nehrunagar & C.G. Road, Ahmedabad`;

  const handleCopy = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(voucherText).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const waUrl = `https://wa.me/917600818768?text=${encodeURIComponent(
    `Hi EDGE - The Lounge Salon, I would like to purchase this Gift Voucher:\n\n${voucherText}`
  )}`;

  return (
    <section className="bg-espresso text-ivory py-20 overflow-hidden">
      <div className="max-w-7xl mx-auto px-5">
        <ScrollReveal>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Live Gold-Embossed Card Preview */}
            <div className="lg:col-span-6">
              <div className="relative rounded-xl border border-champagne/50 bg-gradient-to-br from-[#2d211b] via-[#1c1410] to-[#120d0a] p-8 sm:p-10 shadow-2xl overflow-hidden aspect-[16/10] flex flex-col justify-between">
                {/* Decorative corner glow */}
                <div className="absolute -top-16 -right-16 w-56 h-56 rounded-full bg-champagne/15 blur-3xl pointer-events-none" />
                <div className="flex items-start justify-between relative z-10">
                  <LumiereLogo variant="light" showSubline size="sm" />
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-champagne border border-champagne/40 px-2.5 py-1 rounded-full">
                    <Gift className="w-3 h-3" /> E-Voucher
                  </span>
                </div>

                <div className="relative z-10 my-4">
                  <div className="text-[10px] uppercase tracking-[0.22em] text-ivory/50">
                    Presented To
                  </div>
                  <div className="font-serif italic text-3xl sm:text-4xl text-ivory mt-1 truncate">
                    {recipient || 'Someone Special'}
                  </div>
                  <p className="text-xs text-ivory/70 mt-2 line-clamp-2 max-w-md">
                    &ldquo;{note || 'A moment of quiet luxury awaits you.'}&rdquo;
                  </p>
                </div>

                <div className="relative z-10 flex items-end justify-between border-t border-ivory/10 pt-4">
                  <div>
                    <div className="text-[9px] uppercase tracking-[0.24em] text-ivory/50">
                      Voucher Value
                    </div>
                    <div className="font-serif text-2xl sm:text-3xl text-champagne">
                      {formatINR(amount)}
                    </div>
                  </div>
                  <span className="text-[10px] tracking-[0.18em] uppercase text-ivory/60">
                    Valid 12 Months
                  </span>
                </div>
              </div>
            </div>

            {/* Interactive Controls */}
            <div className="lg:col-span-6">
              <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.24em] text-champagne">
                Thoughtful Gifting
              </span>
              <h2 className="font-serif text-4xl sm:text-5xl font-normal mt-2 leading-tight">
                Gift a <em className="italic text-champagne">moment</em> of serenity
              </h2>
              <p className="text-sm text-ivory/75 mt-3 mb-7 leading-relaxed">
                Personalise an EDGE digital e-voucher redeemable across Bodakdev, Nehrunagar &amp; C.G. Road — watch the embossed card update live.
              </p>

              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-champagne/90 mb-2">
                    Select Value
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {AMOUNTS.map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setAmount(val)}
                        className={`py-2.5 text-xs font-semibold border transition-all ${
                          amount === val
                            ? 'bg-champagne border-champagne text-espressoDeep'
                            : 'border-ivory/25 text-ivory/80 hover:border-champagne'
                        }`}
                      >
                        {formatINR(val)}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-champagne/90 mb-1.5">
                    Recipient Name
                  </label>
                  <input
                    type="text"
                    value={recipient}
                    onChange={(e) => setRecipient(e.target.value)}
                    placeholder="Enter recipient name"
                    className="w-full bg-ivory/10 border border-ivory/20 px-4 py-2.5 text-sm text-ivory placeholder:text-ivory/40 outline-none focus:border-champagne"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-champagne/90 mb-1.5">
                    Personal Note
                  </label>
                  <input
                    type="text"
                    value={note}
                    maxLength={90}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Write a warm note..."
                    className="w-full bg-ivory/10 border border-ivory/20 px-4 py-2.5 text-sm text-ivory placeholder:text-ivory/40 outline-none focus:border-champagne"
                  />
                </div>

                <div className="pt-2 flex flex-wrap gap-3">
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-gold"
                  >
                    <MessageCircle className="w-4 h-4" />
                    Order via WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-2 border border-ivory/35 text-ivory px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] hover:bg-ivory hover:text-espressoDeep transition-all"
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    {copied ? 'Copied' : 'Copy Card Text'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
