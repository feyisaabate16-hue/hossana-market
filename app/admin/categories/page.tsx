import { revalidatePath } from 'next/cache'
import prisma from '../../lib/prisma' // <-- Notice the 2 dots here
import { cookies } from 'next/headers'

async function addCategory(formData: FormData) {
  'use server'
  const cookieStore = await cookies()
  const userId = cookieStore.get('userId')?.value
  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (user?.role !== 'ADMIN') throw new Error("Unauthorized")

  const name = formData.get('name') as string
  const slug = formData.get('slug') as string
  const icon = formData.get('icon') as string
  const feeString = formData.get('postingFee') as string
  const postingFee = feeString ? parseFloat(feeString) : null

  if (!name || !slug) return

  await prisma.category.create({
    data: { name, slug, icon, postingFee }
  })

  revalidatePath('/admin/categories')
  revalidatePath('/') 
}

async function toggleCategoryStatus(id: string, currentStatus: boolean) {
  'use server'
  const cookieStore = await cookies()
  const userId = cookieStore.get('userId')?.value
  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (user?.role !== 'ADMIN') throw new Error("Unauthorized")

  await prisma.category.update({
    where: { id },
    data: { isActive: !currentStatus }
  })

  revalidatePath('/admin/categories')
  revalidatePath('/')
}

export default async function CategoryManager() {
  const categories = await prisma.category.findMany({
    orderBy: { createdAt: 'desc' }
  })

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-white">Category Manager</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* ADD CATEGORY FORM */}
        <div className="md:col-span-1 bg-[#10243B] p-6 rounded-xl shadow-sm border border-slate-800 h-fit">
          <h2 className="text-lg font-semibold text-white mb-4">Add New Category</h2>
          <form action={addCategory} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Category Name</label>
              <input name="name" required type="text" placeholder="e.g. Cars" className="w-full rounded-lg border border-slate-700 bg-slate-900 text-white p-3 focus:border-blue-500 focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Icon (Emoji)</label>
              <input name="icon" type="text" placeholder="e.g. 🚗" className="w-full rounded-lg border border-slate-700 bg-slate-900 text-white p-3 focus:border-blue-500 focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Slug (URL)</label>
              <input name="slug" required type="text" placeholder="e.g. cars" className="w-full rounded-lg border border-slate-700 bg-slate-900 text-white p-3 focus:border-blue-500 focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1">Posting Fee (ETB)</label>
              <input name="postingFee" type="number" step="0.01" placeholder="e.g. 50 (Leave blank for free)" className="w-full rounded-lg border border-slate-700 bg-slate-900 text-white p-3 focus:border-blue-500 focus:outline-none" />
            </div>
            <button type="submit" className="w-full rounded-lg bg-blue-600 py-3 font-bold text-white shadow-md hover:bg-blue-700 transition-all">
              + Add Category
            </button>
          </form>
        </div>

        {/* LIST OF CATEGORIES */}
        <div className="md:col-span-2 bg-[#10243B] p-6 rounded-xl shadow-sm border border-slate-800">
          <h2 className="text-lg font-semibold text-white mb-4">Existing Categories ({categories.length})</h2>
          
          <div className="space-y-3">
            {categories.map((cat) => (
              <div key={cat.id} className={`flex justify-between items-center p-4 rounded-lg border ${cat.isActive ? 'bg-slate-900 border-slate-700' : 'bg-red-900/20 border-red-900/50 opacity-75'}`}>
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{cat.icon || '📁'}</span>
                  <div>
                    <p className="font-semibold text-white">{cat.name}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <p className="text-sm text-slate-400">/{cat.slug}</p>
                      <span className="text-xs font-bold bg-blue-900/30 text-blue-400 px-2 py-0.5 rounded">
                        {cat.postingFee ? `${cat.postingFee} ETB` : 'Free'}
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <form action={async () => {
                    'use server'
                    await toggleCategoryStatus(cat.id, cat.isActive)
                  }}>
                    <button type="submit" className={`px-3 py-1.5 text-sm font-medium rounded-md border transition-all ${cat.isActive ? 'bg-slate-800 text-slate-300 border-slate-600 hover:bg-slate-700' : 'bg-green-600 text-white border-transparent hover:bg-green-700'}`}>
                      {cat.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </form>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  )
}