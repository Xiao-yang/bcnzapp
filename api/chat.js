import {
	api1
} from "@/utils/request.js"

export function latestMessageList(data) {
	return api1('/chat/latest_message_list/', data)
}

export function latestMessageListByRoom(data) {
	return api1('/chat/latest_message_list_by_room/', data)
}

export function friendList(data) {
	return api1('/chat/friend_list/', data)
}

export function deleteFriend(data) {
	return api1('/chat/delete_friend/', data)
}

export function roomList(data) {
	return api1('/chat/room_list/', data)
}

export function roomDetail(data) {
	return api1('/chat/room_detail/', data)
}

export function sendMessage(data) {
	return api1('/chat/send_message/', data)
}

export function readMessage(data) {
	return api1('/chat/read_message/', data)
}

export function chatUserProfile(data) {
	return api1('/chat/chat_user_profile/', data)
}

export function myProfile(data) {
	return api1('/chat/my_profile/', data)
}

export function myProfileUpdate(data) {
	return api1('/chat/my_profile_update/', data)
}

export function requestFriendShip(data) {
	return api1('/chat/request_friend_ship/', data)
}

export function acceptFriendRequest(data) {
	return api1('/chat/accept_friend_request/', data)
}

export function rejectFriendRequest(data) {
	return api1('/chat/reject_friend_request/', data)
}

export function ignoreFriendRequest(data) {
	return api1('/chat/ignore_friend_request/', data)
}

export function rejectForeverFriendRequest(data) {
	return api1('/chat/reject_forever_friend_request/', data)
}

export function friendRequestMeList(data) {
	return api1('/chat/friend_request_me_list/', data)
}

export function friendMyRequestList(data) {
	return api1('/chat/friend_my_request_list/', data)
}

export function messageUnreadCount(data) {
	return api1('/chat/message_unread_count/', data)
}

export function userSearch(data) {
	return api1('/chat/user_search/', data)
}

export function createRoom(data) {
	return api1('/chat/create_room/', data)
}

export function roomInvent(data) {
	return api1('/chat/room_invent/', data)
}

export function roomJoin(data) {
	return api1('/chat/room_join/', data)
}

export function roomLeave(data) {
	return api1('/chat/room_leave/', data)
}

export function chitChatRoomList(data) {
	return api1('/chat/chit_chat_room_list/', data)
}

export function chitChatSendMessage(data) {
	return api1('/chat/chit_chat_send_message/', data)
}

export function chitChatReadMessage(data) {
	return api1('/chat/chit_chat_read_message/', data)
}

export function chitChatLatestMessageList(data) {
	return api1('/chat/chit_chat_latest_message_list/', data)
}

export function latestMessageListByChitRoom(data) {
	return api1('/chat/latest_message_list_by_chit_room/', data)
}

export function chitChatRoomDetail(data) {
	return api1('/chat/chit_chat_room_detail/', data)
}

export function chitChatMessageUnreadCount(data) {
	return api1('/chat/chit_chat_message_unread_count/', data)
}

export function createChitChatRoom(data) {
	return api1('/chat/create_chit_chat_room/', data)
}

export function createChitChatRoomByPool(data) {
	return api1('/chat/create_chit_chat_room_by_pool/', data)
}

export function merchantMyNotifyMessageList(data) {
	return api1('/zr/merchant_my_notify_message_list/', data)
}

export function merchantMyNotifyMessageDetail(data) {
	return api1('/zr/merchant_my_notify_message_detail/', data)
}

export function merchantMyNotifyMessageDelete(data) {
	return api1('/zr/merchant_my_notify_message_delete/', data)
}

export function merchantMyNotifyMessageRead(data) {
	return api1('/zr/merchant_my_notify_message_read/', data)
}
