import { createContext, useContext, useEffect, useRef, useState } from "react";
import { upsertNotifications } from "../helpers/updateNotificationsEntity";
import {
    getNotifications,
    getUnreadNotifications,
} from "../apis/notificationApis";
import { useSetEntities } from "../../global/EntityProvider";
import { useCurrentUser } from "../../auth/hooks/useCurrentUser";
const NotificationContext = createContext(null);

export const NotificationProvider = ({ children }) => {
    const [unreadCount, setUnreadCount] = useState(0);
    const [loadingNotifications, setLoadingNotifications] = useState(true);
    const [nextCursor, setNextCursor] = useState(null);
    const [hasMore, setHasMore] = useState(null);

    const { setEntities } = useSetEntities();

    const user = useCurrentUser();

    useEffect(() => {
        async function fetchUpdates() {
            if (!user) return;
            try {
                const { data } = await getUnreadNotifications();

                setUnreadCount(data.unread);
            } catch (error) {
                console.log(error);
                console.log(error?.response?.data);
            }
        }

        fetchUpdates();
    }, [user]);

    const fetchNotifications = async () => {
        try {
            setLoadingNotifications(true);
            const { data } = await getNotifications(nextCursor);

            console.log(data);
            setEntities((prev) =>
                upsertNotifications(data.notifications, prev)
            );
            setNextCursor(data.nextCursor);
            setHasMore(data.hasMore);
        } catch (error) {
            console.error(error);
            console.error(error.response.data);
        } finally {
            setLoadingNotifications(false);
        }
    };

    return (
        <NotificationContext.Provider
            value={{
                unreadCount,
                setUnreadCount,
                loadingNotifications,
                hasMore,
                fetchNotifications,
            }}
        >
            {children}
        </NotificationContext.Provider>
    );
};

export const useNotification = () => useContext(NotificationContext);
