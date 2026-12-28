import { useEffect } from "react";
import LocNav from "../../navigation/components/LocNav";
import { useNotification } from "../context/NotificationProvider";
import { useNotificationActions } from "../hooks/useNotificationActions";
import NotificationContainer from "./NotificationContainer";
import { getNotifications } from "../apis/notificationApis";
import { useRef } from "react";

export default function NotificationPage() {
    const {
        unreadCount,
        setUnreadCount,
        fetchNotifications,
        hasMore,
        loadingNotifications,
    } = useNotification();
    const { markNotificationsRead } = useNotificationActions();

    const observerRef = useRef(null);

    useEffect(() => {
        if (!unreadCount > 0) return;
        return () => {
            markNotificationsRead();
            setUnreadCount(0);
        };
    }, [unreadCount, markNotificationsRead, setUnreadCount]);

    useEffect(() => {
        fetchNotifications();
    }, []);

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                if (
                    entries[0].isIntersecting &&
                    hasMore &&
                    !loadingNotifications
                ) {
                    fetchNotifications();
                }
            },
            {
                threshold: 0.5,
            }
        );

        if (observerRef.current) {
            observer.observe(observerRef.current);
        }

        return () => observer.disconnect();
    }, [hasMore, loadingNotifications, fetchNotifications]);

    return (
        <div className="bg-[#f8fafc] min-h-screen w-full flex flex-col">
            {/* Decorative background */}
            <div className="pointer-events-none fixed z-0 inset-0 overflow-hidden">
                <div className="absolute left-80 lg:left-1/4 top-0 size-[26rem] lg:size-[40rem] rounded-full bg-amber-200/15 blur-3xl" />
                <div className="absolute bottom-0 right-0 size-[32rem] rounded-full bg-sky-100/30 blur-3xl" />
            </div>

            {/* Navigation */}
            <div className="sticky w-full top-0 backdrop-blur-2xl flex border-b border-white/40 bg-white/60 z-40">
                <LocNav current="Notifications" />
            </div>

            {/* Main */}
            <main className="md:px-4 md:py-6 min-h-0 flex-1 flex flex-col w-full h-full">
                {/* Problem Container */}
                <div className="relative mx-auto w-full flex-1 min-h-0 flex max-w-4xl flex-col gap-6 p-6">
                    <NotificationContainer />
                    {hasMore && <div ref={observerRef}></div>}
                </div>
            </main>
        </div>
    );
}
