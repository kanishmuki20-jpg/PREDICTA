
function TaskCard({ title, description, status }) {
  const statusColors = {
    Growing: "bg-green-100 text-green-700",
    "On Track": "bg-blue-100 text-blue-700",
    "In Progress": "bg-yellow-100 text-yellow-700",
    Completed: "bg-purple-100 text-purple-700",
    Pending: "bg-gray-100 text-gray-700",
  };

  return (
    <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition duration-300">
      <div className="flex justify-between items-start gap-3">
        <div>
          <h3 className="font-semibold text-gray-800 text-lg">
            {title}
          </h3>

          <p className="text-gray-500 text-sm mt-2">
            {description}
          </p>
        </div>

        <span className="text-blue-500 text-xl">↗</span>
      </div>

      <div className="mt-5">
        <span
          className={`px-3 py-1 rounded-full text-xs font-medium ${
            statusColors[status] || "bg-gray-100 text-gray-600"
          }`}
        >
          {status}
        </span>
      </div>
    </div>
  );
}

export default TaskCard;
