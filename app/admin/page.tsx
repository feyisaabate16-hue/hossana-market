import prisma from '../lib/prisma' // <-- FIXED PATH

export default async function AdminOverview() {
  const totalUsers = await prisma.user.count()
  const totalListings = await prisma.listing.count()
  const totalCategories = await prisma.category.count()
  const pendingListings = await prisma.listing.count({ where: { status: 'PENDING' } })

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white">Dashboard Overview</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#10243B] p-6 rounded-xl border border-slate-800">
          <p className="text-sm text-slate-400 mb-1">Total Users</p>
          <p className="text-3xl font-bold text-white">{totalUsers}</p>
        </div>
        <div className="bg-[#10243B] p-6 rounded-xl border border-slate-800">
          <p className="text-sm text-slate-400 mb-1">Total Listings</p>
          <p className="text-3xl font-bold text-white">{totalListings}</p>
        </div>
        <div className="bg-[#10243B] p-6 rounded-xl border border-slate-800">
          <p className="text-sm text-slate-400 mb-1">Total Categories</p>
          <p className="text-3xl font-bold text-white">{totalCategories}</p>
        </div>
        <div className="bg-[#10243B] p-6 rounded-xl border border-slate-800">
          <p className="text-sm text-slate-400 mb-1">Pending Approvals</p>
          <p className="text-3xl font-bold text-orange-500">{pendingListings}</p>
        </div>
      </div>

      <div className="bg-[#10243B] p-6 rounded-xl border border-slate-800 mt-8">
        <h2 className="text-lg font-semibold mb-4 text-white">Welcome to your Super Admin Dashboard</h2>
        <p className="text-slate-400">
          From here, you can manage the entire Hossana Market platform. Use the menu to navigate.
        </p>
      </div>
    </div>
  )
}