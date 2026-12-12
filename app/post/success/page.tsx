import Link from 'next/link'
import { CheckCircle2 } from 'lucide-react'

export default function PostSuccess() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-[#071426]">
      <div className="bg-[#10243B] p-8 rounded-3xl shadow-2xl max-w-md w-full border border-[#071426]">
        
        <div className="flex justify-center mb-6">
          <div className="h-20 w-20 bg-[#168BFF]/20 rounded-full flex items-center justify-center">
            <CheckCircle2 size={40} className="text-[#168BFF]" />
          </div>
        </div>
        
        <h1 className="text-2xl font-black text-white mb-3">
          Listing Submitted!
        </h1>
        <p className="text-[#A7B5C7] mb-2 font-medium">
          Your listing is pending Admin approval. You will see it on the homepage once reviewed.
        </p>
        
        <div className="my-6 border-t border-[#071426] pt-4">
          <h2 className="text-xl font-black text-white mb-2">
            ማስታወቂያዎ ተልኳል!
          </h2>
          <p className="text-[#A7B5C7] text-sm">
            ማስታወቂያዎ በአስተዳዳሪ እስኪፈቀድ በመጠባበቅ ላይ ነው። ከተፈቀደ በኋላ በመነሻ ገጹ ላይ ያዩታል።
          </p>
        </div>

        <Link 
          href="/" 
          className="block w-full rounded-xl bg-[#168BFF] py-4 font-bold text-white shadow-lg hover:bg-[#168BFF]/80 transition-all mt-4"
        >
          Back to Home / ወደ መነሻ ገጽ
        </Link>
        
      </div>
    </div>
  )
}