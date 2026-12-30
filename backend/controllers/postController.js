import Post from "../models/postModel.js";
import Comment from "../models/commentModel.js";
import { io } from "../server.js";
import Like from "../models/likeModel.js";
import { postNotificationService } from "../helpers/notificationService.js";
import mongoose from "mongoose";
import Notification from "../models/notificationModel.js";
import { deleteCloudinaryAsset } from "../utils/deleteCloudinaryAsset.js";
import User from "../models/userModel.js";

export const getGlobalPosts = async (req, res) => {
    try {
        const userId = req.user._id;
        const { cursor } = req.query;

        const limit = 10;

        const query = {};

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

        const posts = await Post.aggregate([
            {
                $match: {
                    ...query,
                },
            },
            {
                $sort: { createdAt: -1, _id: -1 },
            },

            {
                $limit: limit + 1,
            },
            {
                $lookup: {
                    from: Like.collection.name,
                    let: { postId: "$_id" },
                    pipeline: [
                        {
                            $match: {
                                $expr: {
                                    $and: [
                                        { $eq: ["$entity", "$$postId"] },
                                        {
                                            $eq: [
                                                "$user",
                                                new mongoose.Types.ObjectId(
                                                    userId
                                                ),
                                            ],
                                        },
                                        { $eq: ["#entityModel", "Post"] },
                                    ],
                                },
                            },
                        },
                        { $limit: 1 },
                    ],
                    as: "userLike",
                },
            },
            {
                $addFields: {
                    isLiked: { $gt: [{ size: "$userLike" }, 0] },
                },
            },
            {
                $project: {
                    userLike: 0,
                },
            },
            {
                $lookup: {
                    from: User.collection.name,
                    localField: "author",
                    foreignField: "_id",
                    pipeline: [
                        {
                            $project: {
                                name: 1,
                                username: 1,
                                avatar: 1,
                            },
                        },
                    ],
                    as: "author",
                },
            },
            {
                $unwind: "$author",
            },
        ]);

        const hasMore = posts.length > limit;

        if (hasMore) posts.pop();

        const lastPost = posts[posts.length - 1];
        const nextCursor = hasMore
            ? Buffer.from(
                  JSON.stringify({
                      createdAt: lastPost.createdAt,
                      id: lastPost._id,
                  })
              ).toString("base64")
            : null;

        res.status(200).json({ posts, nextCursor, hasMore });
    } catch (error) {
        console.error(error);
        console.error({ msg: "Failed to fetch posts" });
    }
};

export const getClanPosts = async (req, res) => {
    try {
        const userId = req.user._id;
        const { clanId } = req.params;
        const posts = await Post.find({ clan: clanId })
            .populate("author", "name username avatar")
            .sort({ createdAt: 1 })
            .lean();

        const hydrated = await Promise.all(
            posts.map(async (post) => {
                const isLiked = await Like.findOne({
                    user: userId,
                    entity: post._id,
                    entityModel: "Post",
                });

                return { ...post, isLiked: !!isLiked };
            })
        );
        res.status(200).json(hydrated);
    } catch (error) {
        console.error(error.response);
    }
};

export const createPost = async (req, res) => {
    try {
        const { _id: userId } = req.user;

        const { text, media, clan } = req.body;
        console.log(media);
        const newPost = await Post.create({
            author: userId,
            text,
            media,
            clan,
        });

        await newPost.populate("author", "name username avatar");

        io.to(`feed:clan:${clan.toString()}`)
            .to(`feed:user:${userId.toString()}`)
            .emit("new_post", newPost);

        res.status(201).json({ msg: "Post created successfully" });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: "Something went wrong." });
    }
};

export const likePost = async (req, res) => {
    try {
        const userId = req.user._id;
        const { postId } = req.params;

        const post = await Post.findById(postId).populate(
            "author",
            "username name avatar"
        );

        if (!post) return res.status(404).json({ msg: "Post not found" });

        const filter = {
            user: userId,
            entity: postId,
            entityModel: "Post",
        };

        const existingLike = await Like.findOne(filter);

        if (existingLike)
            return res.status(409).json({
                msg: "Like already exists",
            });

        await Like.create(filter);

        const updatedPost = await Post.findByIdAndUpdate(
            postId,
            {
                $inc: { likeCount: 1 },
            },
            { returnDocument: "after" }
        );

        io.to(`feed:clan:${post.clan.toString()}`)
            .to(`feed:user:${post.author._id.toString()}`)
            .to(`feed:post:${postId}`)
            .emit("updated_post", {
                _id: postId,
                likeCount: updatedPost.likeCount,
            });

        const authIsAuthor = userId.equals(post.author._id);

        if (!authIsAuthor) {
            const notification = await postNotificationService(
                "post_like",
                postId,
                post.author._id,
                { username: req.user.username, avatar: req.user?.avatar?.url }
            );
            io.to(post.author._id.toString()).emit(
                "notification",
                notification
            );
        }

        return res.status(200).json({
            msg: "Like added successfully",
            post: {
                _id: postId,
                likeCount: updatedPost.likeCount,
                isLiked: true,
            },
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ msg: "Something went wrong" });
    }
};

export const deletePostLike = async (req, res) => {
    try {
        const userId = req.user._id;
        const { postId } = req.params;

        const post = await Post.findById(postId).populate(
            "author",
            "username name avatar"
        );

        if (!post) return res.status(404).json({ msg: "Post not found" });

        const postLikes = await Like.find({
            entity: post._id,
            entityModel: "Post",
        });

        await Post.findByIdAndUpdate(post._id, {
            $set: { likeCount: postLikes.length },
        });
        const filter = {
            user: userId,
            entity: postId,
            entityModel: "Post",
        };

        const existingLike = await Like.findOne(filter);

        if (existingLike) {
            const deletedLike = await Like.findOneAndDelete(filter);

            if (!deletedLike)
                return res.status(400).json({ msg: "Please try again" });

            const updatedPost = await Post.findByIdAndUpdate(
                postId,
                {
                    $inc: { likeCount: existingLike ? -1 : 1 },
                },
                { returnDocument: "after" }
            );

            io.to(`feed:clan:${post.clan.toString()}`)
                .to(`feed:user:${post.author._id.toString()}`)
                .to(`feed:post:${postId}`)
                .emit("updated_post", {
                    _id: postId,
                    likeCount: updatedPost.likeCount,
                });

            return res.status(200).json({
                msg: "Like removed",
                post: {
                    _id: postId,
                    likeCount: updatedPost.likeCount,
                    isLiked: false,
                },
            });
        } else {
            return res.status(409).json({ msg: "You do not like this post." });
        }
    } catch (error) {
        console.error(error);
        return res.status(500).json({ msg: "Something went wrong" });
    }
};

export const getPostById = async (req, res) => {
    try {
        const { _id: userId } = req.user;
        const { postId } = req.params;
        const post = await Post.findById(postId)
            .populate("author", "name username avatar")
            .lean();
        if (!post) return res.status(404).json({ msg: "Post not found" });

        const isLiked = await Like.findOne({
            user: userId,
            entity: postId,
            entityModel: "Post",
        });
        res.status(200).json({ ...post, isLiked: !!isLiked });
        return;
    } catch (error) {
        console.error(error);
    }
};

export const deletePost = async (req, res) => {
    let session;
    let publicIds = [];

    try {
        const { postId } = req.params;
        const userId = req.user._id;

        const post = await Post.findById(postId);

        if (!post) {
            return res.status(404).json({
                msg: "Post not found",
            });
        }

        if (!post.author.equals(userId)) {
            return res.status(403).json({
                msg: "Unauthorized",
            });
        }

        post.media?.map((media) => publicIds.push(media.publicId));

        session = await mongoose.connection.startSession();

        await session.withTransaction(async () => {
            const postComments = await Comment.find({
                parentPost: post._id,
            }).session(session);

            postComments.map((comment) =>
                comment?.media?.map((media) => publicIds.push(media.publicId))
            );

            const postLikes = await Like.find({
                entity: post._id,
                entityModel: "Post",
            }).session(session);

            const commentLikes = await Like.find({
                entity: {
                    $in: postComments.map((comment) => comment._id),
                },
                entityModel: "Comment",
            }).session(session);

            await Comment.deleteMany(
                {
                    _id: {
                        $in: postComments.map((comment) => comment._id),
                    },
                },
                { session }
            );

            await Like.deleteMany(
                {
                    _id: {
                        $in: [
                            ...postLikes.map((like) => like._id),
                            ...commentLikes.map((like) => like._id),
                        ],
                    },
                },
                { session }
            );

            await Post.findByIdAndDelete(postId).session(session);

            const postNotifications = await Notification.find({
                entity: postId,
                entityModel: "Post",
            });

            const commentNotifications = await Promise.all([
                Notification.find({
                    entity: { $in: postComments.map((comment) => comment._id) },
                    entityModel: "Comment",
                }),
            ]);

            await Notification.deleteMany({
                _id: {
                    $in: [
                        ...postNotifications.map((notif) => notif._id),
                        ...commentNotifications.map((notif) => notif._id),
                    ],
                },
            });
        });

        await Promise.allSettled(publicIds.map(deleteCloudinaryAsset));

        io.to(`feed:clan:${post.clan.toString()}`)
            .to(`feed:user:${post.author.toString()}`)
            .emit("deleted_post", post);

        res.status(200).json({
            msg: "Post deleted successfully",
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: error.message,
        });
    } finally {
        if (session) await session.endSession();
    }
};
