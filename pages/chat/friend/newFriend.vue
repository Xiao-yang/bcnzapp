<template>
    <view class='box'>
        <bc-title title="客户申请列表" :border="false"></bc-title>
		<view class="search">
			<view class="item">
				<up-search placeholder="客户名称" v-model="params.keyword" height="60rpx" shape="square" @search="handleSearch" @custom="handleSearch"></up-search>
			</view>
		</view>
		<view class="tabs">
			<up-tabs @change="handleChangeTab" :list="tabList" lineWidth="30" lineColor="#f56c6c" :activeStyle="{
			            color: '#303133',
			            fontWeight: 'bold',
						fontSize: '28rpx'
			        }" :inactiveStyle="{
			            color: '#606266',
						fontSize: '28rpx'
			        }" itemStyle="padding-left: 15px; padding-right: 15px; height: 34px;">
			</up-tabs>
		</view>
		<view class="content">
			<scroll-view 
			    @scrolltolower="handleLoad"
			    scroll-y="true"
				class="list"
			    :style="{height: `calc(100vh - ${statusBarHeight + 44}px - 160rpx)`}">
				<view class="item" v-for="(item, index) in applyList" :key="item.id">
					<view class="img">
						<bc-image :src="item.image" width="80" height="80" radius="10" errorImage="/static/status/np-friend.png"></bc-image>
					</view>
					<view class="info">
						<view class="top">
							<view class="text">
								<view class="name">
									{{item.name}}
								</view>
								<view class="phone">
									{{item.phone}}
								</view>
							</view>
							<view v-if="item.apply_status === 0" class="btn" style="background-color: #f56c6c;color: #fff;" @click="handleRefuse(item)">
								拒绝
							</view>
							<view v-if="item.apply_status === 0" class="btn" @click="handleAgree(item)">
								同意
							</view>
							<view v-if="item.apply_status === -1" style="color: #f56c6c;font-size: 28rpx;">
								已拒绝
							</view>
							<view v-if="item.apply_status === 1" style="color: #1a9f34;font-size: 28rpx;">
								已同意
							</view>
						</view>
					</view>
				</view>
				<bc-loadmore :status="loadStatus" iconColor="#f56c6c" bgColor="#f3f4f6"></bc-loadmore>
			</scroll-view>
		</view>
		<up-popup :show="showPop" mode="center" @close="showPop = false">
			<view class="pop">
				<view class="cell">
					<view class="title">客户名称：</view>
					<view class="text">{{applyData.name}}</view>
				</view>
				<view class="cell">
					<view class="title">客户号码：</view>
					<view class="text">{{applyData.phone}}</view>
				</view>
				<!-- <view class="cell" v-if="applyType === 'agree'">
					<view class="title">客户等级：</view>
					<view class="text" @click="handleTest" style="color: #f56c6c;">
						{{applyData.level_name}}
						<i class="t-icon t-icon-qiehuan1"></i>
					</view>
				</view> -->
				<view class="cell" v-if="applyType === 'agree'">
					<view class="title">客户性质：</view>
					<view class="text">
						<up-radio-group 
						    v-model="radioValue"
						    placement="column">
							<up-radio activeColor="#00a0ac" :name="2" label="零售店"></up-radio>
							<up-radio activeColor="#00a0ac" :name="1" label="经销商"></up-radio>
							<up-radio activeColor="#00a0ac" :name="0" label="农户"></up-radio>
							<up-radio activeColor="#00a0ac" :name="3" label="工厂"></up-radio>
							<up-radio activeColor="#00a0ac" :name="4" label="物流"></up-radio>
							<up-radio activeColor="#00a0ac" :name="5" label="其他"></up-radio>
						</up-radio-group>
					</view>
				</view>
				<view class="cell" v-if="applyType === 'refuse'">
					<view class="title">拒绝原因：</view>
					<view class="text">
						<textarea type="text" placeholder="拒绝原因(最多输入50个字)" :auto-height="true" maxlength="50" v-model="reasonRefusal" />
					</view>
				</view>
				<view class="btn" @click="handleCommit" :style="{backgroundColor: applyType === 'refuse' ? '#f56c6c' : '#00a0ac'}">
					{{applyType === 'refuse' ? '拒绝' : '同意'}}
				</view>
			</view>
		</up-popup>
		<!-- <selectLevel :levelId="applyData.level" :showLevel="showLevel" @close="showLevel = false" @commit="handleCommitLevel"></selectLevel> -->
    </view>
</template>

<script setup>
	import { pageSkipCheck } from '@/utils/tools.js'
	// import selectLevel from '../../home/components/select-level.vue';
	import {
		merchantCustomerLevelList,
		merchantCustomerApplyList,
		merchantCustomerApplyAccept,
		merchantCustomerApplyReject
	} from '@/api/customer.js'
	
	import { loginStore } from '@/store/login.js'
	const loginInfo = loginStore()
	const {
		userInfo
	} = storeToRefs(loginInfo)
	
    const statusBarHeight = ref('')
	const loadStatus = ref('loading')
	const applyList = ref([])
	const params = reactive({
		desc: "yes",
		order_by: "id",
		page: 1,
		size: 20,
		keyword: "",
		employee_id: "",
		status: 0
	})
	const tabList = ref([
	    { name: '全部', id: 0 },  
	    { name: '待处理', id: 1 },  
	    { name: '已处理', id: 2 },  
	    { name: '已拒绝', id: 3 },
		{ name: '已同意', id: 4 },
	])
	const showPop = ref(false)
	const applyData = ref({})
	const applyType = ref('agree')
	const reasonRefusal = ref('')
	const showLevel = ref(false)
	const radioValue = ref(0)
	
	onLoad(() =>{
		statusBarHeight.value = uni.getSystemInfoSync()['statusBarHeight']
		params.employee_id = userInfo.value.user_id
		getApplyList()
		getLevel()
	})
	
	const handleRefuse = ((item) =>{
		applyData.value.id = item.id
		applyData.value.name = item.name
		applyData.value.phone = item.phone
		applyType.value = 'refuse'
		showPop.value = true
	})
	
	const handleAgree = ((item) =>{
		applyData.value.id = item.id
		applyData.value.name = item.name
		applyData.value.phone = item.phone
		applyType.value = 'agree'
		radioValue.value = 0
		showPop.value = true
	})
	
	// const handleTest = (() =>{
	// 	showLevel.value = true
	// })
	
	// const handleCommitLevel = ((e) =>{
	// 	applyData.value.level = e.id
	// 	applyData.value.level_name = e.name
	// 	showLevel.value = false
	// })
	
	const handleCommit = (() =>{
		if(applyType.value === 'agree'){
			if(/vip/i.test(applyData.value.level_name)){ // 申请VIP客户判断有无权限
				if(pageSkipCheck('申请VIP', 'btn', '申请VIP')){
					merchantCustomerApplyAccept({
						apply_id: applyData.value.id,
					    level_id:applyData.value.level ? applyData.value.level : '',
						employee_id: userInfo.value.user_id,
						property: radioValue.value
					}).then(res => {
						showPop.value = false
						uni.$u.toast('已同意申请');
						params.page = 1
						getApplyList()
					}).catch(err => {
						uni.$u.toast(err.msg);
					})
				}
			}else{ // 普通客户
			    merchantCustomerApplyAccept({
			    	apply_id: applyData.value.id,
			        level_id:applyData.value.level ? applyData.value.level : '',
			    	employee_id: userInfo.value.user_id,
			    	property: radioValue.value
			    }).then(res => {
			    	showPop.value = false
			    	uni.$u.toast('已同意申请');
			    	params.page = 1
			    	getApplyList()
			    }).catch(err => {
			    	uni.$u.toast(err.msg);
			    })
			}
		}else{
			merchantCustomerApplyReject({
				apply_id: applyData.value.id,
                note: reasonRefusal.value,
			}).then(res => {
				showPop.value = false
				uni.$u.toast('已拒绝申请');
				params.page = 1
				getApplyList()
		    }).catch(err => {
		    	uni.$u.toast(err.msg);
		    }).finally(() =>{
				reasonRefusal.value = ''
			})
		}
	})
	
	const handleSearch = (() =>{
		applyList.value = []
		params.page = 1
		getApplyList()
	})
	
	const handleChangeTab = ((e) =>{
		params.status = e.id
		params.page = 1
		applyList.value = []
		getApplyList()
	})
	
	// 获取数据
	const getApplyList = (() => {
		loadStatus.value = 'loading'
		merchantCustomerApplyList(params).then(res => {
			if (params.page == 1) {
				applyList.value = res.list
			} else {
				applyList.value = [...applyList.value, ...res.list]
			}
			if (applyList.value.length === 0) {
				loadStatus.value = 'empty';
			} else if (res.list.length < params.size) {
				loadStatus.value = 'nomore';
			} else if (res.count === applyList.value.length) {
				loadStatus.value = 'nomore';
			} else {
				loadStatus.value = 'loadmore';
			}
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
	
	const handleLoad = (() => {
		if (loadStatus.value != 'loadmore') {
			return false
		}
		loadStatus.value = 'loading'
		params.page += 1
		setTimeout(() => {
			getApplyList()
		}, 100);
	})
	const getLevel = (() =>{
		merchantCustomerLevelList({
			desc: "yes",
			order_by: "id",
			page: 1,
			size: 1000,
			keyword: "",
			export: 0,
			status: 1
		}).then(res => {
			let data = res.list.find(item => item.name === '普通客户')
			if(data){
				applyData.value.level = data.id
				applyData.value.level_name = data.name
			}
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
		.search{
			padding: 0rpx 20rpx;
			display: flex;
			align-items: center;
			width: 100%;
			height: 90rpx;
			background-color: #fff;
			.item{
				flex: 1;
			}
			.btn{
				margin-right: 15rpx;
				padding: 5rpx 15rpx;
				color: #fff;
				background-color: $theme-color;
				font-size: 26rpx;
				border-radius: 10rpx;
			}
		}
		.tabs{
			height: 70rpx;
			background-color: #fff;
			border-bottom: 1rpx solid #f0f3f8;
			::v-deep .u-tabs__wrapper__nav__item{
				width: 20%;
				height: 70rpx !important;
			}
		}
		.content{
			width: 100%;
			.list{
				width: 100%;
				.item {
					padding: 25rpx 30rpx 0rpx;
					display: flex;
					justify-content: space-between;
					background-color: #fff;
				
					.img {
						margin-right: 20rpx;
				
						image {
							width: 80rpx;
							height: 80rpx;
							border-radius: 10rpx;
						}
					}
				
					.info {
						padding-bottom: 25rpx;
						flex: 1;
						border-bottom: 1rpx solid #f0f3f8;
				
						.top {
							display: flex;
							align-items: center;
							justify-content: space-between;
							height: 80rpx;
				
							.text {
								flex: 1;
				
								.name {
									color: #333;
									font-size: 32rpx;
								}
				
								.phone {
									color: #808388;
									font-size: 26rpx;
								}
							}
				
							.tip {
								color: #808388;
								font-size: 28rpx;
							}
				
							.btn {
								margin-left: 20rpx;
								padding: 6rpx 20rpx;
								font-size: 26rpx;
								background-color: #f2f2f2;
								color: #484848;
								border-radius: 15rpx;
							}
						}
					}
				}
			}
		}
		.pop{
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