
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
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(forecastSchema)
  });

  const submit = (data) => {
    alert("Forecast submitted successfully!");
    console.log(data);
    reset();
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow max-w-lg">
      <h2 className="text-xl font-bold mb-4">
        Business Forecast Form
      </h2>

      <form onSubmit={handleSubmit(submit)} className="space-y-3">

        <input
          {...register("businessName")}
          placeholder="Business Name"
          className="w-full border p-2 rounded"
        />
        <p className="text-red-500">{errors.businessName?.message}</p>

        <input
          {...register("product")}
          placeholder="Product Name"
          className="w-full border p-2 rounded"
        />
        <p className="text-red-500">{errors.product?.message}</p>

        <input
          type="number"
          {...register("sales")}
          placeholder="Monthly Sales"
          className="w-full border p-2 rounded"
        />
        <p className="text-red-500">{errors.sales?.message}</p>

        <input
          type="number"
          {...register("revenue")}
          placeholder="Expected Revenue"
          className="w-full border p-2 rounded"
        />
        <p className="text-red-500">{errors.revenue?.message}</p>

        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          Submit Forecast
        </button>

      </form>
    </div>
  );
}

export default ForecastForm;
