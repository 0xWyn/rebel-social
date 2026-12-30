import Notification from "../models/notificationModel.js";
import mongoose from "mongoose";

export const getNotifications = async (req, res) => {
    try {
        const { _id: userId } = req.user;
        const { cursor, limit = 15 } = req.query;

        const pageSize = Math.min(Number(limit) || 15, 30);

        const query = {
            receiver: userId,
        };

        if (cursor) {
            const { createdAt, id } = JSON.parse(
                Buffer.from(cursor, "base64").toString()
            );

            query.$or = [
                { createdAt: { $lt: new Date(createdAt) } },
                {
                    createdAt: new Date(createdAt),
                    _id: { $lt: new mongoose.Types.ObjectId(id) },
                },
            ];
        }

        const notifications = await Notification.find(query)
            .sort({ createdAt: -1, _id: -1 })
            .limit(pageSize + 1)
            .lean();

        const hasMore = notifications.length > pageSize;

        if (hasMore) notifications.pop();

        const lastNotification = notifications.at(-1);

        const nextCursor =
            hasMore && lastNotification
                ? Buffer.from(
                      JSON.stringify({
                          createdAt: lastNotification.createdAt,
                          id: lastNotification._id,
                      })
                  ).toString("base64")
                : null;

        res.status(200).json({ notifications, nextCursor, hasMore });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: error.message });
    }
};

export const getUnreadNotifications = async (req, res) => {
    try {
        const { _id: userId } = req.user;
        const unreadCount = await Notification.countDocuments({
            receiver: userId,
            readAt: null,
        });

        res.status(200).json({ unread: unreadCount });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const readChatNotifications = async (req, res) => {
    try {
        const user = req.user;
        const { chatId } = req.params;
        await Notification.deleteMany({
            sourceModel: "Chat",
            source: chatId,
            receiver: user._id,
        });
        res.status(200).json({ msg: "Notifications cleared successfully" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const readNotifications = async (req, res) => {
    try {
        const ids = req.body;
        const userId = req.user._id;

        const updated = await Notification.updateMany(
            { _id: { $in: ids }, receiver: userId, readAt: null },
            { $set: { readAt: new Date() } }
        );

        res.status(202).json({
            msg: `${updated.modifiedCount} notification(s) updated!`,
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const deleteNotification = async (req, res) => {
    try {
        const { notificationId } = req.params;
        const user = req.user;

        const notification = await Notification.findById(notificationId);
        if (!notification) {
            return res.status(404).json({ msg: "Notification not found" });
        }

        if (notification.receiver.toString() !== user._id.toString()) {
            return res.status(403).json({ msg: "Forbidden" });
        }

        await Notification.findByIdAndDelete(notificationId);
        res.status(200).json({ msg: "Notification deleted successfully" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
