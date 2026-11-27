import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useCart } from '../context/CartContext';

export default function Checkout() {
  const { cartId } = useParams();
  const navigate = useNavigate();
  const { cart, getCart } = useCart();

  // 'cash' للدفع عند الاستلام، 'online' للدفع الإلكتروني
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const activeCartId = cartId || cart?._id;

  function getAuthHeaders() {
    const token =
      localStorage.getItem('token') ||
      localStorage.getItem('userToken') ||
      '';
    return { token };
  }

  // 1. الدفع نقداً عند الاستلام (Cash Order)
  async function payWithCash(shippingAddress, headers) {
    const { data } = await api.post(
      `/orders/${activeCartId}`,
      { shippingAddress },
      { headers }
    );
    toast.success(data.message || 'تم تأكيد الطلب والدفع عند الاستلام بنجاح');
    await getCart();
    navigate('/allorders');
  }

  // 2. الدفع الإلكتروني (Online Checkout Session)
  async function payOnline(shippingAddress, headers) {
    const { data } = await api.post(
      `/orders/checkout-session/${activeCartId}`,
      { shippingAddress },
      {
        headers,
        params: { url: window.location.origin },
      }
    );

    const checkoutUrl = data?.session?.url || data?.url;
    if (checkoutUrl) {
      window.location.href = checkoutUrl;
    } else {
      toast.error('تعذر فتح صفحة الدفع الإلكتروني');
    }
  }

  const formik = useFormik({
    initialValues: {
      city: '',
      phone: '',
      details: '',
    },
    validationSchema: Yup.object({
      city: Yup.string()
        .trim()
        .min(2, 'يرجى إدخال اسم المدينة')
        .required('المدينة مطلوبة'),
      phone: Yup.string()
        .trim()
        .matches(/^01[0125][0-9]{8}$/, 'يرجى إدخال رقم هاتف مصري صحيح')
        .required('رقم الهاتف مطلوب'),
      details: Yup.string()
        .trim()
        .min(5, 'يرجى كتابة تفاصيل العنوان بشكل واضح')
        .required('تفاصيل العنوان مطلوبة'),
    }),
    onSubmit: async (values) => {
      if (!activeCartId) {
        toast.error('لا توجد سلة نشطة لإتمام الدفع');
        return;
      }

      const headers = getAuthHeaders();
      if (!headers.token) {
        toast.error('يرجى تسجيل الدخول أولاً لإتمام الدفع');
        return;
      }

      const shippingAddress = {
        city: values.city.trim(),
        phone: values.phone.trim(),
        details: values.details.trim(),
      };

      setIsSubmitting(true);
      try {
        if (paymentMethod === 'cash') {
          await payWithCash(shippingAddress, headers);
        } else {
          await payOnline(shippingAddress, headers);
        }
      } catch (error) {
        toast.error(
          error.response?.data?.message || 'حدث خطأ أثناء إتمام عملية الدفع'
        );
      } finally {
        setIsSubmitting(false);
      }
    },
  });

  return (
    <div className="container mx-auto px-4 my-10 max-w-2xl">
      <div className="bg-white border rounded-2xl p-6 sm:p-8 shadow-sm">
        {/* رأس الصفحة + إجمالي السلة */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">إتمام الدفع</h1>
            <p className="text-sm text-gray-500 mt-1">
              اختاري طريقة الدفع وأدخلي بيانات التوصيل
            </p>
          </div>

          {cart?.totalCartPrice !== undefined && (
            <div className="bg-emerald-50 text-emerald-700 px-4 py-2 rounded-xl text-sm font-bold">
              الإجمالي: {cart.totalCartPrice} ج.م
            </div>
          )}
        </div>

        {/* اختيار طريقة الدفع: كاش أو أونلاين */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
          <button
            type="button"
            onClick={() => setPaymentMethod('cash')}
            className={`p-4 rounded-xl border text-right transition ${
              paymentMethod === 'cash'
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                : 'bg-gray-50 text-gray-800 hover:bg-gray-100 border-gray-200'
            }`}
          >
            <div className="font-bold text-sm">الدفع نقداً (Cash)</div>
            <div
              className={`text-xs mt-1 ${
                paymentMethod === 'cash' ? 'text-emerald-100' : 'text-gray-500'
              }`}
            >
              الدفع عند استلام الطلب
            </div>
          </button>

          <button
            type="button"
            onClick={() => setPaymentMethod('online')}
            className={`p-4 rounded-xl border text-right transition ${
              paymentMethod === 'online'
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                : 'bg-gray-50 text-gray-800 hover:bg-gray-100 border-gray-200'
            }`}
          >
            <div className="font-bold text-sm">الدفع أونلاين (Online)</div>
            <div
              className={`text-xs mt-1 ${
                paymentMethod === 'online'
                  ? 'text-emerald-100'
                  : 'text-gray-500'
              }`}
            >
              الدفع الإلكتروني بالبطاقة
            </div>
          </button>
        </div>

        {/* نموذج بيانات الشحن */}
        <form onSubmit={formik.handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              المدينة
            </label>
            <input
              type="text"
              name="city"
              placeholder="مثال: القاهرة"
              value={formik.values.city}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className="w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            {formik.touched.city && formik.errors.city && (
              <p className="text-xs text-red-600 mt-1">{formik.errors.city}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              رقم الهاتف
            </label>
            <input
              type="tel"
              name="phone"
              placeholder="01xxxxxxxxx"
              value={formik.values.phone}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className="w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            {formik.touched.phone && formik.errors.phone && (
              <p className="text-xs text-red-600 mt-1">{formik.errors.phone}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              تفاصيل العنوان
            </label>
            <textarea
              name="details"
              rows="3"
              placeholder="الشارع، رقم المبنى، الشقة، أو أي علامة مميزة..."
              value={formik.values.details}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className="w-full border rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            {formik.touched.details && formik.errors.details && (
              <p className="text-xs text-red-600 mt-1">
                {formik.errors.details}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-emerald-600 text-white py-3 rounded-xl font-semibold text-sm hover:bg-emerald-700 disabled:opacity-60 transition mt-2"
          >
            {isSubmitting
              ? 'جاري التنفيذ...'
              : paymentMethod === 'cash'
              ? 'تأكيد الدفع نقداً'
              : 'متابعة للدفع الإلكتروني'}
          </button>
        </form>
      </div>
    </div>
  );
}