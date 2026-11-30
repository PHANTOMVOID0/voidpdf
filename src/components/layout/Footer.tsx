'use client';

import React from 'react';
import Link from 'next/link';
import { Shield, Lock, Zap } from 'lucide-react';

export interface FooterProps {
  locale?: string;

  [key: string]: any;
}

export function Footer({ locale = 'en' }: FooterProps) {
  return (
    <footer className="w-full border-t border-white/10 bg-black/60 backdrop-blur-xl mt-auto relative z-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded bg-gradient-to-br from-purple-500 to-rose-500 flex items-center justify-center">
                <span className="text-white font-black text-xs">V</span>
              </div>
              <span className="text-lg font-bold text-white tracking-tight">
                void<span className="text-purple-400">pdf</span>
              </span>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Universal client-side PDF workstation. All operations execute strictly in your browser memory via WebAssembly. Zero files uploaded to any server.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-3">Tools</h4>
            <ul className="space-y-2 text-xs text-zinc-400">
              <li><Link href={`/${locale}/tools/merge-pdf`} className="hover:text-purple-400 transition-colors">Merge PDF</Link></li>
              <li><Link href={`/${locale}/tools/split-pdf`} className="hover:text-purple-400 transition-colors">Split PDF</Link></li>
              <li><Link href={`/${locale}/tools/compress-pdf`} className="hover:text-purple-400 transition-colors">Compress PDF</Link></li>
              <li><Link href={`/${locale}/tools/sign-pdf`} className="hover:text-purple-400 transition-colors">Sign PDF</Link></li>
              <li><Link href={`/${locale}/tools/edit-pdf`} className="hover:text-purple-400 transition-colors">Edit PDF</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-3">Resources</h4>
            <ul className="space-y-2 text-xs text-zinc-400">
              <li><Link href={`/${locale}/about`} className="hover:text-purple-400 transition-colors">About voidpdf</Link></li>
              <li><Link href={`/${locale}/faq`} className="hover:text-purple-400 transition-colors">Frequently Asked Questions</Link></li>
              <li><Link href={`/${locale}/studio`} className="hover:text-purple-400 transition-colors">PDF Studio Canvas</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-3">Privacy & Trust</h4>
            <div className="space-y-2 text-xs text-zinc-400">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-emerald-400" />
                <span>Zero Server Uploads</span>
              </div>
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-purple-400" />
                <span>Client-Side Encryption</span>
              </div>
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-rose-400" />
                <span>Hardware Accelerated WASM</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <p>© {new Date().getFullYear()} voidpdf. Pure client-side processing.</p>
          <div className="flex items-center gap-6">
            <span>Bangla & Unicode Engine Active</span>
            <span>WASM 64-bit</span>
          </div>
        </div>
      </div>
    </footer>
  );
}