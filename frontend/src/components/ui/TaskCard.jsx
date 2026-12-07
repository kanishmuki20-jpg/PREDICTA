
function TaskCard({ title, description, status }) {
  return (
    <div className="bg-white p-4 rounded-lg shadow mb-4">
      <h3 className="font-bold text-lg">{title}</h3>
      <p className="text-gray-500">{description}</p>
      <span className="text-blue-600">{status}</span>
    </div>
  );
}

export default TaskCard;
