'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ImageUploader } from '../components/ImageUploader'
import { createListing } from '../actions/post-actions'
import imageCompression from 'browser-image-compression'
import { useLanguage } from '../lib/Providers'

export function PostForm({
  categories,
  isFeeEnabled,
  telebirrNumber,
}: {
  categories: any[]
  isFeeEnabled: boolean
  telebirrNumber: string
}) {
  const { t } = useLanguage()
  const [imageUrls, setImageUrls] = useState<string[]>([])
  const [isPending, startTransition] = useTransition()
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (imageUrls.length === 0) {
      alert(t.uploadPhotoPrompt)
      return
    }

    const formData = new FormData(e.currentTarget)
    formData.append('imageUrls', JSON.stringify(imageUrls))

    if (isFeeEnabled) {
      const receiptFile = formData.get('receipt') as File
      if (receiptFile && receiptFile.size > 0) {
        try {
          const compressed = await imageCompression(receiptFile, {
            maxSizeMB: 0.5,
            maxWidthOrHeight: 1200,
            useWebWorker: true,
          })
          formData.set('receipt', compressed)
        } catch (err) {
          console.error('Receipt compression failed:', err)
        }
      }
    }

    startTransition(async () => {
      const result = await createListing(formData)
      if (result.error) {
        alert(result.error)
      } else {
        router.push('/post/success')
      }
    })
  }

  return (
    <div className="py-4">
      <header className="px-4 pb-4 flex items-center justify-between border-b border-slate-800 mb-4">
        <h1 className="text-xl font-bold text-white">{t.createListing}</h1>
        <Link href="/" className="text-sm font-semibold text-slate-400 hover:text-white transition-colors">
          {t.cancel}
        </Link>
      </header>

      <form onSubmit={handleSubmit} className="px-4 space-y-6 pb-24">
        <div className="bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-700">
          <ImageUploader onUploadComplete={setImageUrls} />
        </div>

        <div className="bg-slate-800 rounded-2xl shadow-sm border border-slate-700 overflow-hidden">
          <div className="p-4 space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 block">
                {t.categoryLabel}
              </label>
              <select
                name="categoryId"
                required
                className="w-full rounded-xl border border-slate-700 bg-slate-900 text-white p-3 focus:border-blue-500 focus:outline-none appearance-none"
              >
                <option value="">{t.selectCategory}</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name} {cat.postingFee ? `(Fee: ${cat.postingFee} ETB)` : '(Free)'}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 block">
                {t.titleLabel}
              </label>
              <input
                name="title"
                required
                type="text"
                placeholder={t.titlePlaceholder}
                className="w-full rounded-xl border border-slate-700 bg-slate-900 text-white p-3 focus:border-blue-500 focus:outline-none placeholder-slate-500"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 block">
                {t.priceLabel}
              </label>
              <input
                name="price"
                required
                type="number"
                placeholder={t.pricePlaceholder}
                className="w-full rounded-xl border border-slate-700 bg-slate-900 text-white p-3 focus:border-blue-500 focus:outline-none placeholder-slate-500"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 block">
                {t.locationLabel}
              </label>
              <input
                name="location"
                required
                type="text"
                defaultValue={t.locationPlaceholder}
                className="w-full rounded-xl border border-slate-700 bg-slate-900 text-white p-3 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 block">
                {t.phoneLabel}
              </label>
              <input
                name="phone"
                required
                type="tel"
                placeholder={t.phonePlaceholder}
                className="w-full rounded-xl border border-slate-700 bg-slate-900 text-white p-3 focus:border-blue-500 focus:outline-none placeholder-slate-500"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 block">
                {t.description}
              </label>
              <textarea
                name="description"
                required
                rows={4}
                placeholder={t.descPlaceholder}
                className="w-full rounded-xl border border-slate-700 bg-slate-900 text-white p-3 focus:border-blue-500 focus:outline-none placeholder-slate-500"
              ></textarea>
            </div>
          </div>
        </div>

        {isFeeEnabled && (
          <div className="bg-orange-950/30 rounded-2xl shadow-sm border border-orange-900/50 overflow-hidden">
            <div className="p-4 space-y-4">
              <div className="flex items-center gap-2 text-orange-400 font-bold mb-2">
                💰 {t.paymentRequired}
              </div>
              <p className="text-sm text-orange-300/80">
                {t.paymentInstruction} <b>{telebirrNumber}</b>.
              </p>

              <div>
                <label className="text-xs font-bold text-orange-400 uppercase tracking-wider mb-1 block">
                  {t.transactionId}
                </label>
                <input
                  name="transactionId"
                  required
                  type="text"
                  placeholder={t.transactionPlaceholder}
                  className="w-full rounded-xl border border-orange-900/50 bg-slate-900 text-white p-3 focus:border-orange-500 focus:outline-none placeholder-slate-600"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-orange-400 uppercase tracking-wider mb-1 block">
                  {t.receiptScreenshot}
                </label>
                <input
                  name="receipt"
                  required
                  type="file"
                  accept="image/*"
                  className="w-full rounded-xl border border-orange-900/50 bg-slate-900 text-white p-3 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-orange-900/30 file:text-orange-400 hover:file:bg-orange-900/50"
                />
              </div>
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="w-full rounded-xl bg-blue-600 py-4 font-bold text-white shadow-lg shadow-blue-600/20 hover:bg-blue-700 transition-all active:scale-95 text-lg disabled:opacity-50"
        >
          {isPending ? t.posting : t.submitPost}
        </button>
      </form>
    </div>
  )
}