<template>
    <view class='box'>
        <bc-title title="" :border="false" bgColor="#fff"></bc-title>
		<view class="content">
			<view class="img">
				<bc-image :src="userData.user_image" width="120" height="120" radius="10" errorImage="/static/status/np-friend.png"></bc-image>
			</view>
			<view class="info">
				<view class="name">
					<i class="t-icon t-icon-vip-fill" v-if="/vip/i.test(userData.level_name)"></i>
					<text class="bc-line-2">{{userData.name}}</text>
				</view>
			<view class="phone">
				手机号：{{userData.phone}}
			</view>
			</view>
		</view>
		<view class="company">
			<view class="company_item">
				<view class="title">
					公司名称
				</view>
				<view class="text">
					{{userData.company_name}}
				</view>
			</view>
			<view class="company_item" style="border: none;">
				<view class="title">
					公司地址
				</view>
				<view class="text">
					{{userData.address}}
				</view>
			</view>
		</view>
		<view class="btn">
			<view class="btn_item" @click="handleChatMessage">
				<up-icon name="chat" color="#566688" size="45rpx"></up-icon>
				<text>发消息</text>
			</view>
			<view class="btn_item" @click="handlePhone">
				<up-icon name="phone" color="#566688" size="45rpx"></up-icon>
				<text>电话联系</text>
			</view>
			<view class="btn_item" @click="handleShowGoods(userData.id)">
				<text>客户可见商品</text>
			</view>
			<view class="btn_item" @click="handleCoupon(userData.user)">
				<text>优惠券</text>
			</view>
			<view class="btn_item" @click="handleApply(userData)">
				<text>申请VIP</text>
			</view>
		</view>
		<up-popup :show="showPop" mode="bottom" @close="showPop = false">
			<view class="pop">
				<view class="btn" v-for="item in btnList" :key="item.id" @click="handleBtn(item.id)">
					{{item.name}}
				</view>
			</view>
		</up-popup>
		
		<up-popup :show="showPopVip" mode="center" @close="showPopVip = false">
			<view class="pop_vip">
				<view class="cell">
					<view class="title">客户名称：</view>
					<view class="text">{{applyData.name}}</view>
				</view>
				<view class="cell">
					<view class="title">客户号码：</view>
					<view class="text">{{applyData.phone}}</view>
				</view>
				<view class="cell">
					<view class="title">客户等级：</view>
					<view class="text" @click="handleTest" style="color: #f56c6c;">
						{{applyData.level_name}}
						<i class="t-icon t-icon-qiehuan1"></i>
					</view>
				</view>
				<view class="cell">
					<view class="title">备&emsp;&emsp;注：</view>
					<view class="text">
						<textarea type="text" placeholder="备注" :auto-height="true" maxlength="50" v-model="applyData.note" />
					</view>
				</view>
				<view class="btn" @click="handleCommit">
					确认申请
				</view>
			</view>
		</up-popup>
		<selectLevel :levelId="applyData.level_id" :showLevel="showLevel" @close="showLevel = false" @commit="handleCommitLevel"></selectLevel>
    </view>
</template>

<script setup>
	import { pageSkipCheck } from '@/utils/tools.js'
	import selectLevel from '../../home/components/select-level.vue';
	import {
		deleteFriend
	} from '@/api/chat.js'
	import {
		merchantCustomerLevelApplyCreate
	} from '@/api/customer.js'
	const userData = ref({})
	const showPop = ref(false)
	const btnList = ref([{
			name: '删除',
			id: 1
		},
		{
			name: '取消',
			id: 2
		}
	])
	const tabList = ref([
	    { name: '普通客户' },  
	    { name: 'VIP客户' }
	])
	const showPopVip = ref(false)
	const applyData = ref({
		customer_id: '',
		level_id: '',
		level_name: '',
		note: "",
		name: '',
		phone: '',
	})
	const showLevel = ref(false)
	
	onLoad((options) =>{
		console.log(options);
		const pages = getCurrentPages();  // 无需import
		const page = pages[pages.length - 1];
		const eventChannel = page.getOpenerEventChannel();
		eventChannel.on('friendInfo', (data) => {
			userData.value = data.data
			console.log(userData.value,111);
		})
	})
	
	const handleChatMessage = (() =>{
		uni.navigateTo({
			url: `/pages/chat/chatMessage?id=${userData.value.room}&otherUserId=${userData.value.user}&name=${userData.value.name}`
		})
	})
	
	const handlePhone = (() =>{
		uni.makePhoneCall({
			phoneNumber: userData.value.phone
		});
	})
	
	const handleShowGoods = ((id) =>{
		uni.navigateTo({
			url: `/pages/home/customerManage/visibleGoods?id=${id}`
		})
	})
	
	const handleCoupon = ((id) =>{
		uni.navigateTo({
			url: `/pages/home/customerManage/userCoupon?id=${id}`
		})
	})
	
	const handleApply = ((item) =>{
		if(pageSkipCheck('申请VIP', 'btn', '申请VIP')){
			showPopVip.value = true
			applyData.value.customer_id = item.id
			applyData.value.level_id = item.level
			applyData.value.level_name = item.level_name
			applyData.value.phone = item.phone
			applyData.value.name = item.name
			applyData.value.note = ''
		}
	})
	
	const handleTest = (() =>{
		showLevel.value = true
	})
	
	const handleCommit = (() =>{
		console.log(11111111);
		merchantCustomerLevelApplyCreate(applyData.value).then(res => {
			uni.$u.toast("申请成功");
			showPopVip.value = false
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
	
	const handleCommitLevel = ((e) =>{
		applyData.value.level_id = e.id
		applyData.value.level_name = e.name
		showLevel.value = false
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
			padding: 50rpx 30rpx;
			display: flex;
			align-items: center;
			justify-content: space-between;
			width: 100%;
			background-color: #fff;
			.info{
				padding: 10rpx 0rpx;
				margin-left: 30rpx;
				height: 120rpx;
				flex: 1;
				.name{
					display: flex;
					align-items: center;
					margin-bottom: 10rpx;
					font-size: 34rpx;
					font-weight: 500;
					color: #333;
					i{
						width: 50rpx;
						height: 50rpx;
					}
					text{
						flex: 1;
					}
				}
				.phone{
					color: #666;
					font-size: 28rpx;
				}
			}
			.img{
				image{
					width: 120rpx;
					height: 120rpx;
					border-radius: 10rpx;
				}
			}
		}
		.company{
			padding: 10rpx 30rpx;
			margin-top: 20rpx;
			background-color: #fff;
			.company_item{
				padding: 25rpx 0rpx;
				border-bottom: 1rpx solid #f3f4f6;
				.title{
					font-size: 26rpx;
					color: #808388;
				}
				.text{
					margin-top: 10rpx;
					font-size: 32rpx;
				}
			}
		}
		.btn{
			margin-top: 20rpx;
			background-color: #fff;
			color: #566688;
			.btn_item{
				display: flex;
				align-items: center;
				justify-content: center;
				height: 90rpx;
				border-bottom: 1rpx solid #f3f4f6;
				font-weight: 600;
				text{
					margin-left: 10rpx;
					font-size: 28rpx;
				}
			}
		}
		.pop {
			padding: 20rpx 50rpx;
			width: 100%;
		
			.btn {
				margin-bottom: 20rpx;
				padding: 20rpx 0rpx;
				text-align: center;
			}
		
			.btn:nth-child(1) {
				color: #f56c6c;
			}
			.btn:nth-child(2) {
				color: #666;
			}
		}
		.pop_vip{
			padding: 60rpx 40rpx 20rpx;
			width: 80vw;
			background-color: #fff;
			.cell{
				margin-bottom: 20rpx;
				display: flex;
				font-size: 28rpx;
				.title{
					color: #333;
				}
				.text{
					flex: 1;
					color: #666;
					textarea{
						padding: 2rpx 0rpx 10rpx;
						width: 100%;
						font-size: 28rpx;
						border-bottom: 1rpx solid #e8e8e8;
					}
				}
			}
			.btn{
				margin-top: 50rpx;
				display: flex;
				align-items: center;
				justify-content: center;
				width: 100%;
				height: 70rpx;
				font-size: 28rpx;
				color: #fff;
				background-color: $theme-color;
				border-radius: 10rpx;
			}
		}
	}
</style>