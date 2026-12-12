'use client'

import { useState, useRef } from 'react'
import imageCompression from 'browser-image-compression'
import { createClient } from '@supabase/supabase-js'
import { X, Loader2, Plus } from 'lucide-react'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
)

export function ImageUploader({ onUploadComplete }: { onUploadComplete: (urls: string[]) => void }) {
  const [uploading, setUploading] = useState(false)
  const [images, setImages] = useState<string[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    if (images.length + files.length > 3) {
      alert("You can only upload a maximum of 3 photos.")
      return
    }

    setUploading(true)
    const newUrls: string[] = []

    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      
      const options = {
        maxSizeMB: 0.5, 
        maxWidthOrHeight: 1200,
        useWebWorker: true,
      }

      try {
        const compressedFile = await imageCompression(file, options)
        
        const fileExt = file.name.split('.').pop()
        const fileName = `${Math.random()}.${fileExt}`
        const { error } = await supabase.storage.from('listings').upload(fileName, compressedFile)
        
        if (!error) {
          const { data } = supabase.storage.from('listings').getPublicUrl(fileName)
          newUrls.push(data.publicUrl)
        }
      } catch (error) {
        console.error("Error uploading image:", error)
      }
    }

    const updatedImages = [...images, ...newUrls]
    setImages(updatedImages)
    onUploadComplete(updatedImages)
    setUploading(false)
    
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const removeImage = (urlToRemove: string) => {
    const updated = images.filter(url => url !== urlToRemove)
    setImages(updated)
    onUploadComplete(updated)
  }

  const slots = [0, 1, 2]

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        {slots.map((index) => {
          const imageUrl = images[index]

          return (
            <div key={index} className="aspect-square rounded-xl relative overflow-hidden">
              {imageUrl ? (
                <div className="w-full h-full relative animate-in fade-in zoom-in duration-300">
                  <img src={imageUrl} className="w-full h-full object-cover" alt="Upload preview" />
                  <button 
                    type="button" 
                    onClick={() => removeImage(imageUrl)}
                    className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-1 hover:bg-red-500 transition-colors"
                  >
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="w-full h-full border-2 border-dashed border-slate-700 rounded-xl bg-slate-800/50 flex flex-col items-center justify-center hover:border-blue-500 hover:bg-slate-800 transition-all group"
                >
                  {uploading && index === images.length ? (
                    <Loader2 className="text-blue-500 animate-spin" size={24} />
                  ) : (
                    <Plus size={24} className="text-slate-500 group-hover:text-blue-500 transition-colors mb-1" />
                  )}
                </button>
              )}
            </div>
          )
        })}
      </div>
      
      <p className="text-xs text-slate-500 text-center">
        Upload up to 3 photos. They will be automatically compressed for fast loading.
      </p>

      <input 
        type="file" 
        multiple 
        accept="image/*" 
        onChange={handleFileChange} 
        disabled={uploading || images.length >= 3} 
        ref={fileInputRef}
        className="hidden" 
      />
    </div>
  )
}