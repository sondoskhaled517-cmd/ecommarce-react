import { useEffect, useState } from 'react';
import Slider from 'react-slick';
import api from '../services/api';

export default function CategorySlider() {
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  async function getCategories() {
    try {
      const { data } = await api.get('/categories');
      setCategories(data.data || []);
    } catch (error) {
      console.error('Error fetching categories:', error);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    getCategories();
  }, []);

  const settings = {
    dots: false,
    infinite: true,
    speed: 500,
    slidesToShow: 6,
    slidesToScroll: 2,
    autoplay: true,
    autoplaySpeed: 2500,
    responsive: [
      { breakpoint: 1024, settings: { slidesToShow: 4 } },
      { breakpoint: 768, settings: { slidesToShow: 3 } },
      { breakpoint: 480, settings: { slidesToShow: 2 } },
    ],
  };

  if (isLoading) {
    return <p className="text-center py-6 text-gray-500">جاري تحميل الأقسام...</p>;
  }

  return (
    <div className="my-10">
      <h3 className="text-xl font-bold mb-4 text-gray-800">تسوق حسب القسم</h3>
      <Slider {...settings}>
        {categories.map((cat) => (
          <div key={cat._id} className="px-2">
            <div className="bg-white rounded-xl border p-3 text-center hover:shadow-md transition cursor-pointer">
              <img
                src={cat.image}
                alt={cat.name}
                className="w-full h-36 object-cover rounded-lg mb-2"
              />
              <h4 className="text-sm font-semibold text-gray-700 truncate">
                {cat.name}
              </h4>
            </div>
          </div>
        ))}
      </Slider>
    </div>
  );
}