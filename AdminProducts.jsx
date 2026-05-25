import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ChevronLeft, Search, Plus, Edit2, Trash2, Eye, Package, ToggleLeft, ToggleRight } from 'lucide-react'
import { productAPI } from '../services/api'
import { formatCurrency } from '../utils/formatters'
import useAuthStore from '../stores/authStore'
import { toast } from '../components/ToastContainer'

export default function AdminProducts() {
  const navigate = useNavigate()
  const { user } = useAuthStore()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    if (user?.role !== 'owner' && user?.role !== 'admin') {
      navigate('/')
      return
    }
    fetchProducts()
  }, [user])

  const fetchProducts = async () => {
    setLoading(true)
    try {
      const res = await productAPI.getAll({ limit: 100 })
      setProducts(res.data.products)
    } catch (error) {
      toast.notify('Gagal memuat produk', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Yakin ingin menghapus produk ini?')) return
    try {
      await productAPI.deleteProduct(id)
      toast.notify('Produk dihapus', 'success')
      fetchProducts()
    } catch (error) {
      toast.notify('Gagal menghapus', 'error')
    }
  }

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.game.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-100 sticky top-0 z-40">
        <div className="flex items-center gap-3 px-4 h-14">
          <button onClick={() => navigate('/admin')} className="p-2 -ml-2 hover:bg-gray-100 rounded-full">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <h1 className="text-lg font-bold">Kelola Produk</h1>
          <button className="ml-auto p-2 bg-[#00A9E0] text-white rounded-lg">
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="p-4 max-w-7xl mx-auto">
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Cari produk..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm outline-none focus:border-[#00A9E0]"
          />
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Produk</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Game</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Harga</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Stok</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Terjual</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  [...Array(5)].map((_, i) => (
                    <tr key={i} className="border-b border-gray-50">
                      <td colSpan={7} className="px-4 py-4"><div className="h-4 skeleton w-full"/></td>
                    </tr>
                  ))
                ) : filteredProducts.length === 0 ? (
                  <tr><td colSpan={7} className="px-4 py-12 text-center text-gray-500">Tidak ada produk</td></tr>
                ) : (
                  filteredProducts.map(product => (
                    <tr key={product._id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                            <Package className="w-5 h-5 text-gray-400" />
                          </div>
                          <div>
                            <p className="font-medium text-sm text-gray-900">{product.name}</p>
                            <p className="text-xs text-gray-500">{product.category}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-1 bg-gray-100 rounded-lg text-xs font-medium capitalize">{product.game}</span>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-sm text-[#00A9E0]">{formatCurrency(product.price)}</p>
                        {product.originalPrice && (
                          <p className="text-xs text-gray-400 line-through">{formatCurrency(product.originalPrice)}</p>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <p className={`text-sm font-medium ${product.stock < 10 ? 'text-red-500' : 'text-gray-900'}`}>
                          {product.stock}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-sm text-gray-900">{product.sold}</p>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          product.isAvailable ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}>
                          {product.isAvailable ? 'Aktif' : 'Nonaktif'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1">
                          <button onClick={() => navigate(`/product/${product.slug}`)} className="p-1.5 hover:bg-gray-100 rounded-lg">
                            <Eye className="w-4 h-4 text-gray-500" />
                          </button>
                          <button className="p-1.5 hover:bg-gray-100 rounded-lg">
                            <Edit2 className="w-4 h-4 text-blue-500" />
                          </button>
                          <button onClick={() => handleDelete(product._id)} className="p-1.5 hover:bg-red-50 rounded-lg">
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
