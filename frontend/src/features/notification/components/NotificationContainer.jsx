import { useEffect } from "react";
import { useEntities } from "../../global/EntityProvider";
import { useNotification } from "../context/NotificationProvider";
import DateSection from "./DateSection";

export default function NotificationContainer() {
    const { loadingNotifications } = useNotification();
    const { entities } = useEntities();

    const notifications = Object.values(entities?.notifications ?? {});

    const sections = notifications
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .reduce((dates, notification) => {
            const date = new Date(notification.createdAt).toDateString();

            if (!dates[date]) {
                dates[date] = [];
            }

            dates[date].push(notification);

            return dates;
        }, {});

    return (
        <>
            {notifications.length > 0 ? (
                <section className="flex-1 min-h-0 relative rounded-2xl flex flex-col gap-2">
                    {Object.entries(sections).map(([key, value]) => (
                        <DateSection
                            key={key}
                            date={key}
                            notifications={value}
                        />
                    ))}
                </section>
            ) : loadingNotifications ? (
                <section className="flex-1 min-h-0 relative rounded-[28px] border border-white/60 bg-white/50 backdrop-blur-2xl p-6 px-8 shadow-[0_10px_40px_rgba(15,23,42,0.05)] min-w-xs">
                    <div className="animate-pulse space-y-3">
                        {Array.from({ length: 20 }).map((_, i) => (
                            <div
                                key={i}
                                className="w-full h-12 bg-slate-950/7 rounded-[20px]"
                            />
                        ))}
                    </div>
                </section>
            ) : (
                <div className="flex-1 flex items-center justify-center">
                    No notifications yet.
                </div>
            )}
        </>
    );
}
