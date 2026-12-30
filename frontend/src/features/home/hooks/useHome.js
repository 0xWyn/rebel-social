import { useEffect, useState } from "react";
import { useFeedPosts } from "../../feed/hooks/useFeedPosts";
import { useFeedRoom } from "../../feed/socket/useFeedRoom";
import { useFeedSocket } from "../../feed/socket/useFeedSocket";
import { useFeed } from "../../feed/context/FeedProvider";

export const useHome = () => {
    useFeedSocket();
    useFeedRoom("public", "main");

    const { fetchGlobalPosts } = useFeedPosts();
    const { markPageFetched, hasFetchedPage } = useFeed();

    const {
        homeFeedControls: { page },
    } = useFeed();

    useEffect(() => {
        if (hasFetchedPage("home", null, page)) return;

        const fetch = async () => {
            try {
                await fetchGlobalPosts();
                markPageFetched("home", null, page);
            } catch (error) {
                console.error(error);
            }
        };

        fetch();
    }, [page]);
};
