<template>
    <view class='box'>
        <bc-title title="公司通知" rightBtn="全部已读" @rightClick="handleRead"></bc-title>
		<view class="content">
			<view class="item" v-for="item in notifyList" :key="item.id">
				<view class="top">
					<view class="title bc-line-1">
						{{item.title}}
					</view>
					<view class="time">
						<text>{{messageTime(item.u_time)}}</text>
						<view style="width: 20rpx;height: 20rpx;background-color: red;border-radius: 50%;" v-if="item.message_status !== 2"></view>
					</view>
				</view>
				<view class="bottom" @click="handleGo(item.id)">
					<view class="text bc-line-1">
						<view class="bc-line-2" v-html="item.content"></view>
					</view>
				</view>
				<view class="file" v-if="item.file_list.length > 0">
					<i class="t-icon t-icon-fujian"></i>
					<text>有附件，点击查看</text>
				</view>
			</view>
			<bc-loadmore :status="loadStatus" iconColor="#f56c6c" bgColor="#f3f4f6"></bc-loadmore>
		</view>
    </view>
</template>

<script setup>
	import { messageTime } from "@/utils/tools.js"
	import { 
		merchantMyNotifyMessageList,
		merchantMyNotifyMessageDelete,
		merchantMyNotifyMessageRead
	} from '@/api/chat.js'
	const params = reactive({
		desc: "yes",
		order_by: "id",
		page: 1,
		size: 20,
		keyword: "",
		read_status: 0,
		notify_type: 0,
		sender: ""
	})
	const notifyList = ref([])
	const loadStatus = ref('loading')
	
	onShow(() =>{
		params.page = 1
		getCompanyNewInfo()
		// uni.$on('notifyUpdate', (data) => {
		// 	params.page = 1
		// 	notifyList.value = []
		// 	getCompanyNewInfo()
		// })
	})
	
	// onUnload(() =>{
	// 	uni.$off('notifyUpdate');
	// })
	
	onReachBottom(() =>{
		if (loadStatus.value != 'loadmore') {
			return false
		}
		loadStatus.value = 'loading'
		params.page += 1
		setTimeout(() => {
			getCompanyNewInfo()
		}, 100);
	})
	
	const handleGo = ((id) =>{
		uni.navigateTo({
			url: "/pages/chat/companyNoticeDetail?id=" + id
		})
	})
	
	const handleRead = (() =>{
		uni.showModal({
			title: '提示',
			content: '是否全部已读消息',
			success: (res) => {
				if (res.confirm) {
					merchantMyNotifyMessageRead().then((res) => {
						uni.$u.toast("操作成功");
						notifyList.value = []
						params.page = 1
						getCompanyNewInfo()
						uni.$emit('notifyUpdate')
		            }).catch(err => {
		            	uni.$u.toast(err.msg);
		            })
				}
			}
		});
	})
	
	const getCompanyNewInfo = (() =>{
		loadStatus.value = 'loading'
		merchantMyNotifyMessageList(params).then((res) => {
			if (params.page == 1) {
				notifyList.value = res.list
			} else {
				notifyList.value = [...notifyList.value, ...res.list]
			}
			if (notifyList.value.length === 0) {
				loadStatus.value = 'empty';
			} else if (res.list.length < params.size) {
				loadStatus.value = 'nomore';
			} else if (res.list.count === notifyList.value.length) {
				loadStatus.value = 'nomore';
			} else {
				loadStatus.value = 'loadmore';
			}
		}).catch(err =>{
			uni.$u.toast(err.msg);
		})
	})
</script>

<style>
	page{
		background-color: #f3f4f6;
	}
</style>
<style lang='scss' scoped>
    .box{
		.content{
			padding: 20rpx;
			.item{
				margin-bottom: 20rpx;
				padding: 20rpx;
				background-color: #fff;
				border-radius: 5rpx;
				.top{
					padding-bottom: 10rpx;
					display: flex;
					align-items: center;
					justify-content: space-between;
					border-bottom: 1rpx solid #f4f4f4;
					.title{
						margin-right: 20rpx;
						font-size: 30rpx;
						flex: 1;
					}
					.time{
						display: flex;
						align-items: center;
						justify-content: center;
						font-size: 26rpx;
						text{
							margin-right: 5rpx;
						}
					}
				}
				.bottom{
					padding: 20rpx 0rpx 10rpx;
					font-size: 28rpx;
					.text{
						overflow-y: scroll;
					}
				}
				.file{
					display: flex;
					align-items: center;
					text{
						margin-left: 5rpx;
						color: #2970ff;
						font-size: 24rpx;
					}
				}
			}
		}
	}
</style>