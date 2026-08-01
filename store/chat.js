import { defineStore } from "pinia";
import { ref } from "vue";

export const chatStore = defineStore('chat', () => {
	const notifyCount = ref(0) // 未读消息数量
	const newFriendCount = ref(0) // 新好友申请数量
	const totalCount = ref(0)
	const notifyList = ref([]) // 未读消息列表
	
	const updateNotifyCount = ((num) => { // 更新未读消息数量
		notifyCount.value = num
		updateTotalCount()
	})
	
	const updateNewFriendCount = ((num) => { // 更新新好友申请数量
		newFriendCount.value = num
		updateTotalCount()
	})
	
	const updateTotalCount = (() =>{
		totalCount.value = notifyCount.value + newFriendCount.value
	})
	
	const updateNotifyList = ((arr) =>{
		notifyList.value = arr
	})
	
	const setTabBadges = (() => { // 设置tabbar角标
		if(totalCount.value > 0){ // 设置角标
			uni.setTabBarBadge({
			  index: 2,
			  text: totalCount.value.toString()
			})
		}else{
			uni.removeTabBarBadge({
			  index: 2
			})
		}
	})
	
	return {
		notifyCount,
		newFriendCount,
		totalCount,
		notifyList,
		updateNotifyCount,
		updateNewFriendCount,
		setTabBadges,
		updateNotifyList
	}
}, {
	persist: {
		key: 'chatData',
		storage: {
			getItem(key) {
				return uni.getStorageSync(key)
			},
			setItem(key, val) {
				uni.setStorageSync(key, val)
			}
		},
		paths: ['notifyCount', 'newFriendCount', 'totalCount'], //指定数据持久化
	}
})