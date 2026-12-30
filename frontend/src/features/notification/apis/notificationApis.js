import API from "../../../utils/axiosInterceptor";

export const getNotifications = (cursor) => {
    return API.get(`notifications`, { params: { cursor } });
};

export const getUnreadNotifications = () => API.get(`notifications/new`);

export const readNotifications = (ids) => {
    return API.patch(`notifications/read`, ids);
};
