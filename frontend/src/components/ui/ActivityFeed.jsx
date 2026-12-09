
import { useEffect, useState } from "react";
import socket from "../../socket";

function ActivityFeed() {
    const [activities, setActivities] = useState([]);

    useEffect(() => {
        socket.connect();

        const handleActivity = (activity) => {
            setActivities((prev) => [activity, ...prev]);
        };

        socket.on("workspace_activity", handleActivity);

        return () => {
            socket.off("workspace_activity", handleActivity);
            socket.disconnect();
        };
    }, []);

    return (
        <div className="bg-white p-5 rounded-lg shadow mt-6">
            <h2 className="text-xl font-bold mb-4">
                Live Workspace Activity
            </h2>

            {activities.length === 0 ? (
                <p className="text-gray-500">
                    No recent activities
                </p>
            ) : (
                <div className="space-y-3">
                    {activities.map((activity, index) => (
                        <div
                            key={activity.taskId + activity.type + index}
                            className="border-b pb-3"
                        >
                            <p className="font-medium">
                                {activity.message}
                            </p>
                            <p className="text-sm text-gray-500">
                                {new Date(activity.createdAt).toLocaleString()}
                            </p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default ActivityFeed;
