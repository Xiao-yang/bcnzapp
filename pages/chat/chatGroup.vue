<template>
    <view class='box'>
        <bc-title title="聊天组"></bc-title>
		<view class="content">
			<view class="user">
				<view class="user_item" v-for="item in userList" :key="item.user_id">
					<view class="">
						<bc-image :src="item.image" width="100" height="100" radius="10" errorImage="/static/status/np-friend.png"></bc-image>
					</view>
					<view class="text bc-line-1">
						{{item.nick_name}}
					</view>
				</view>
				<!-- <view class="user_item" @click="showPop = true, type = 'add'">
					<view class="img">
						<up-icon name="plus" color="#666666" size="40rpx"></up-icon>
					</view>
					<view class="text">
					</view>
				</view>
				<view class="user_item" @click="showPop = true, type = 'rem'">
					<view class="img">
						<up-icon name="minus" color="#666666" size="40rpx"></up-icon>
					</view>
					<view class="text">
					</view>
				</view> -->
			</view>
			<view class="btn">
				<view class="">
					置顶
				</view>
				<view class="">
					投诉
				</view>
			</view>
		</view>
		<up-popup :show="showPop" mode="bottom" @close="showPop = false">
			<view class="pop">
				<view class="search" v-show="type === 'add'">
					<up-search shape="square" placeholder="搜索用户" v-model="keyword"></up-search>
				</view>
				<scroll-view 
				    class="list" 
					scroll-y
					:style="{height: `calc(80vh - ${type === 'add' ? '220rpx' : '140rpx'})`}">
					<view class="list_item">
						<view class="list_img">
							<bc-image :src="image" width="70" height="70" radius="10" errorImage="/static/status/np-friend.png"></bc-image>
						</view>
						<view class="list_info">
							的还是到四大
						</view>
						<view class="list_check">
							
						</view>
					</view>
				</scroll-view>
				<view class="pop_btn" :style="{backgroundColor: type === 'add' ? '#00a0ac' : '#de3026'}">
					{{type === 'add' ? '确认' : '踢出群聊'}}
				</view>
			</view>
		</up-popup>
    </view>
</template>

<script setup>
	import { roomDetail } from '@/api/chat.js'
	const roomId = ref('')
	const userList = ref([])
	const showPop = ref(false)
	const type = ref('add')
	
	onLoad((options) =>{
		roomId.value = options.id
		getRoomDetail()
	})
	
	// 获取房间信息
	const getRoomDetail = (() =>{
		roomDetail({room_id: roomId.value}).then((res) => {
			userList.value = res.room_user_list
		}).catch(err => {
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
		width: 100%;
		.content{
			width: 100%;
			.user{
				padding: 40rpx 10rpx;
				display: flex;
				align-items: center;
				background-color: #fff;
				.user_item{
					display: flex;
					flex-direction: column;
					align-items: center;
					justify-content: center;
					width: 20%;
					.text{
						margin-top: 5rpx;
						width: 100%;
						font-size: 26rpx;
						line-height: 30rpx;
						height: 30rpx;
						color: #666;
						text-align: center;
					}
					.img{
						display: flex;
						align-items: center;
						justify-content: center;
						width: 100rpx;
						height: 100rpx;
						border: 1rpx solid #666;
						border-radius: 10rpx;
					}
				}
			}
			.btn{
				margin-top: 20rpx;
				background-color: #fff;
				view{
					padding: 15rpx 25rpx;
					font-size: 28rpx;
					color: #333;
					border-bottom: 1rpx solid #f3f4f6;
				}
			}
		}
		.pop{
			padding: 30rpx 20rpx;
			width: 100%;
			height: 80vh;
			.search{
				height: 80rpx;
			}
			.list{
				padding: 15rpx 0rpx;
				box-sizing: border-box;
				height: calc(80vh - 60rpx - 160rpx);
				.list_item{
					padding: 10rpx;
					display: flex;
					align-items: center;
					border-bottom: 1rpx solid #f3f4f6;
					.list_info{
						margin-left: 20rpx;
						font-size: 28rpx;
						color: #333;
					}
				}
			}
			.pop_btn{
				display: flex;
				align-items: center;
				justify-content: center;
				height: 80rpx;
				font-size: 30rpx;
				background-color: $theme-color;
				color: #fff;
				border-radius: 10rpx;
			}
		}
	}
</style>