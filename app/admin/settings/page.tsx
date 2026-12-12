import { revalidatePath } from 'next/cache'
import prisma from '../../lib/prisma'
import { cookies } from 'next/headers'

async function saveSettings(formData: FormData) {
  'use server'
  
  const cookieStore = await cookies()
  const userId = cookieStore.get('userId')?.value
  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (user?.role !== 'ADMIN') throw new Error("Unauthorized")

  const feeEnabled = formData.get('feeEnabled') === 'on'

  // Save the Master Switch
  await prisma.platformSetting.upsert({
    where: { key: 'postingFeeEnabled' },
    update: { value: feeEnabled ? 'true' : 'false' },
    create: { key: 'postingFeeEnabled', value: feeEnabled ? 'true' : 'false' }
  })

  // Optional: You can also save your Telebirr number here later!
  const telebirrNumber = formData.get('telebirrNumber') as string
  if (telebirrNumber) {
    await prisma.platformSetting.upsert({
      where: { key: 'telebirrNumber' },
      update: { value: telebirrNumber },
      create: { key: 'telebirrNumber', value: telebirrNumber }
    })
  }

  revalidatePath('/admin/settings')
  revalidatePath('/post') 
}

export default async function PlatformSettings() {
  const settings = await prisma.platformSetting.findMany()
  
  const isFeeEnabled = settings.find(s => s.key === 'postingFeeEnabled')?.value === 'true'
  const telebirrNumber = settings.find(s => s.key === 'telebirrNumber')?.value || ''

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800">Platform Settings</h1>
      
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
        <h2 className="text-lg font-semibold mb-4 border-b pb-2">Monetization & Posting Fees</h2>
        
        <form action={saveSettings} className="space-y-6 max-w-md">
          
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
            <div>
              <p className="font-medium text-gray-900">Require Payment to Post</p>
              <p className="text-sm text-gray-500">Turn this ON to charge sellers. Fees are set per category.</p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" name="feeEnabled" defaultChecked={isFeeEnabled} className="sr-only peer" />
              <div className="w-11 h-6 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Your Telebirr Number (For Payments)</label>
            <input 
              name="telebirrNumber" 
              type="text" 
              defaultValue={telebirrNumber} 
              placeholder="e.g. 0911223344"
              className="w-full rounded-lg border border-gray-300 p-3 focus:border-blue-500 focus:outline-none" 
            />
            <p className="text-xs text-gray-500 mt-2">Sellers will send money to this number.</p>
          </div>

          <button type="submit" className="rounded-lg bg-blue-600 px-6 py-3 font-bold text-white shadow-md hover:bg-blue-700">
            Save Settings
          </button>
        </form>
      </div>
    </div>
  )
}