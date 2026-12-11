
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

const forecastSchema = z.object({
  businessName: z.string().trim().min(3, "Enter business name"),
  product: z.string().trim().min(2, "Enter product name"),
  sales: z.coerce.number().min(1, "Enter valid sales"),
  revenue: z.coerce.number().min(1, "Enter valid revenue")
});

function ForecastForm() {
  const [result, setResult] = useState(null);

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(forecastSchema)
  });

  const submit = (data) => {
    const averageRevenue = data.revenue / data.sales;

    setResult({
      businessName: data.businessName,
      product: data.product,
      sales: data.sales,
      revenue: data.revenue,
      averageRevenue
    });
  };

  const formatCurrency = (value) =>
    `₹${Number(value).toLocaleString("en-IN", {
      maximumFractionDigits: 2
    })}`;

  return (
    <div className="max-w-2xl space-y-6">

      <div className="bg-white p-6 rounded-2xl shadow-sm border">
        <h2 className="text-xl font-bold mb-2">
          Business Forecast Form
        </h2>

        <p className="text-gray-500 mb-5">
          Enter your business sales details to generate a summary.
        </p>

        <form onSubmit={handleSubmit(submit)} className="space-y-4">

          <div>
            <input
              {...register("businessName")}
              placeholder="Business Name"
              className="w-full border p-3 rounded-xl"
            />
            <p className="text-red-500 text-sm">
              {errors.businessName?.message}
            </p>
          </div>

          <div>
            <input
              {...register("product")}
              placeholder="Product Name"
              className="w-full border p-3 rounded-xl"
            />
            <p className="text-red-500 text-sm">
              {errors.product?.message}
            </p>
          </div>

          <div>
            <input
              type="number"
              min="1"
              {...register("sales")}
              placeholder="Monthly Sales (Quantity)"
              className="w-full border p-3 rounded-xl"
            />
            <p className="text-red-500 text-sm">
              {errors.sales?.message}
            </p>
          </div>

          <div>
            <input
              type="number"
              min="1"
              {...register("revenue")}
              placeholder="Monthly Revenue (₹)"
              className="w-full border p-3 rounded-xl"
            />
            <p className="text-red-500 text-sm">
              {errors.revenue?.message}
            </p>
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 text-white px-4 py-3 rounded-xl hover:bg-blue-700"
          >
            Generate Forecast
          </button>

        </form>
      </div>

      {result && (
        <div className="bg-white p-6 rounded-2xl shadow-sm border">
          <h2 className="text-xl font-bold text-gray-800 mb-2">
            Forecast Summary
          </h2>

          <p className="text-gray-500 mb-5">
            Business: {result.businessName}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

            <div className="bg-blue-50 p-4 rounded-xl">
              <p className="text-sm text-gray-500">Product</p>
              <h3 className="font-bold text-lg">
                {result.product}
              </h3>
            </div>

            <div className="bg-green-50 p-4 rounded-xl">
              <p className="text-sm text-gray-500">Monthly Sales</p>
              <h3 className="font-bold text-lg">
                {result.sales.toLocaleString("en-IN")} units
              </h3>
            </div>

            <div className="bg-purple-50 p-4 rounded-xl">
              <p className="text-sm text-gray-500">Monthly Revenue</p>
              <h3 className="font-bold text-xl text-purple-700">
                {formatCurrency(result.revenue)}
              </h3>
            </div>

            <div className="bg-orange-50 p-4 rounded-xl">
              <p className="text-sm text-gray-500">
                Average Revenue Per Sale
              </p>
              <h3 className="font-bold text-xl text-orange-700">
                {formatCurrency(result.averageRevenue)}
              </h3>
            </div>

          </div>

          <p className="text-sm text-gray-500 mt-5">
            This summary is calculated from the sales information you entered.
            It is not an AI-generated future prediction.
          </p>
        </div>
      )}

    </div>
  );
}

export default ForecastForm;
