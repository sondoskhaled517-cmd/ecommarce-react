import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../../services/api';

export default function CategoryDetails() {
  const { id } = useParams();
  const [category, setCategory] = useState(null);
  const [subcategories, setSubcategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedSub, setSelectedSub] = useState('all');
  const [isLoading, setIsLoading] = useState(true);

  async function getCategoryData() {
    setIsLoading(true);
    setSelectedSub('all');
    try {
      const [catRes, subRes, prodRes] = await Promise.all([
        api.get(`/categories/${id}`),
        api.get(`/categories/${id}/subcategories`),
        api.get(`/products`, { params: { 'category[in]': id } }),
      ]);
      setCategory(catRes.data.data || null);
      setSubcategories(subRes.data.data || []);
      setProducts(prodRes.data.data || []);
    } catch (error) {
      console.error('Error fetching category details:', error);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    getCategoryData();
  }, [id]);

  const displayedProducts =
    selectedSub === 'all'
      ? products
      : products.filter((prod) =>
          prod.subcategory?.some((sub) => sub._id === selectedSub)
        );

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="w-10 h-10 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 my-10">
      {/* تفاصيل القسم */}
      {category && (
        <div className="bg-white border rounded-2xl p-6 mb-8 flex flex-col sm:flex-row items-center gap-6 shadow-sm">
          <img
            src={category.image}
            alt={category.name}
            className="w-28 h-28 object-cover rounded-xl"
          />
          <div>
            <span className="text-xs font-semibold text-emerald-600">قسم</span>
            <h1 className="text-2xl font-bold text-gray-800 mt-1">
              {category.name}
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              عدد المنتجات: {displayedProducts.length}
            </p>
          </div>
        </div>
      )}

      {/* الأقسام الفرعية */}
      {subcategories.length > 0 && (
        <div className="mb-8">
          <h2 className="text-lg font-bold text-gray-800 mb-3">الأقسام الفرعية</h2>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedSub('all')}
              className={`px-4 py-2 rounded-full text-xs font-semibold border transition ${
                selectedSub === 'all'
                  ? 'bg-emerald-600 text-white border-emerald-600'
                  : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              الكل ({products.length})
            </button>

            {subcategories.map((sub) => (
              <button
                key={sub._id}
                type="button"
                onClick={() => setSelectedSub(sub._id)}
                className={`px-4 py-2 rounded-full text-xs font-semibold border transition ${
                  selectedSub === sub._id
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-white text-gray-700 hover:bg-gray-50'
                }`}
              >
                {sub.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* منتجات القسم */}
      <h2 className="text-xl font-bold text-gray-800 mb-5">منتجات القسم</h2>

      {displayedProducts.length === 0 ? (
        <p className="text-center py-10 text-gray-500">
          لا توجد منتجات متاحة في هذا القسم حالياً.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {displayedProducts.map((product) => (
            <div
              key={product._id}
              className="bg-white border rounded-xl overflow-hidden shadow-sm hover:shadow-md transition flex flex-col justify-between"
            >
              <Link to={`/product/${product._id}`} className="block p-4">
                <img
                  src={product.imageCover}
                  alt={product.title}
                  className="w-full h-48 object-contain mb-3"
                />
                <h3 className="font-semibold text-gray-800 text-sm line-clamp-1">
                  {product.title}
                </h3>
                <div className="flex items-center justify-between mt-3">
                  <span className="font-bold text-gray-900">
                    {product.price} ج.م
                  </span>
                  <span className="text-xs text-amber-500 font-semibold">
                    ★ {product.ratingsAverage}
                  </span>
                </div>
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}