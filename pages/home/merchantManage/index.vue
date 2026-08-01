<template>
    <view class='box'>
        <bc-title title="商户认证审核列表" :border="false"></bc-title>
		<view class="search">
			<view class="item">
				<up-search placeholder="请输入关键字" v-model="params.key_word" height="60rpx" shape="square" @search="handleSearch" @custom="handleSearch"></up-search>
			</view>
		</view>
		<view class="tabs">
			<up-tabs :list="tabList" @change="handleChange" lineWidth="30" lineColor="#f56c6c" :activeStyle="{
			            color: '#303133',
			            fontWeight: 'bold',
						fontSize: '28rpx'
			        }" :inactiveStyle="{
			            color: '#606266',
						fontSize: '28rpx'
			        }" itemStyle="padding-left: 15px; padding-right: 15px; height: 30px;">
			</up-tabs>
		</view>
		<view class="content">
			<scroll-view 
			    @scrolltolower="handleLoad"
			    scroll-y="true"
				class="list"
			    :style="{height: `calc(100vh - ${statusBarHeight + 44}px - 160rpx)`}">
				<view class="item" v-for="(item, index) in applyList" :key="item.id">
					<view class="info">
						<view class="info_content">
							<view class="info_item">
								<view :style="{color: item.review_status === 2 ? '#2bdc70' : item.review_status === 3 ? 'red' : '#ccc'}">{{item.review_status_info}}</view>
							</view>
							<view class="info_item">
								<view>商户：</view>
								<view>{{item.name}}</view>
							</view>
							<view class="info_item">
								<view>电话：</view>
								<view>{{item.username}}</view>
 							</view>
							<view class="info_item">
								<view>员工：</view>
								<view>{{item.review_user_info ? item.review_user_info.name : ''}}</view>
							</view>
							<view class="info_item">
								<view>审&ensp;核&ensp;时&ensp;间&ensp;：</view>
								<view>{{item.review_time}}</view>
							</view>
							<view class="info_item">
								<view>用户创建时间：</view>
								<view>{{item.c_time}}</view>
							</view>
							<view class="info_item">
								<view>资料上传时间：</view>
								<view>{{item.review_upload_time}}</view>
							</view>
							<view class="info_item">
								<view>营&ensp;业&ensp;执&ensp;照&ensp;：</view>
								<image v-if="item.business_license_img" :src="item.business_license_img" mode="aspectFill" @click="handlePerview(item.business_license_img)"></image>
								<image v-else src="/static/status/noimg.png" mode=""></image>
							</view>
							<view class="info_item">
								<view>农药&ensp;许可证&ensp;：</view>
								<image v-if="item.pesticide_img" :src="item.pesticide_img" mode="aspectFill" @click="handlePerview(item.pesticide_img)"></image>
								<image v-else src="/static/status/noimg.png" mode=""></image>
							</view>
						</view>
					</view>
					<view class="btns" v-if="item.review_status === 1">
						<view class="" @click="handleApply(item)">
							审核
						</view>
					</view>
				</view>
				<bc-loadmore :status="loadStatus" iconColor="#f56c6c" bgColor=""></bc-loadmore>
			</scroll-view>
		</view>
		<up-popup :show="showPop" mode="center">
			<view class="pop">
				<view class="cell">
					<up-radio-group
					    v-model="viewParams.review_status">
						<up-radio style="margin-right: 40rpx;" activeColor="#00a0ac" :name="1" label="同意"></up-radio>
						<up-radio activeColor="#00a0ac" :name="2" label="拒绝"></up-radio>
					</up-radio-group>
				</view>
				<view class="cell">
					<view class="title bc-must-form">员&emsp;&emsp;工：</view>
					<view class="text" @click="isShow = true">
						<input disabled type="text" placeholder="请选择员工" style="pointer-events: none;" v-model="employeeName" />
					</view>
				</view>
				<view class="cell" v-if="viewParams.review_status === 2">
					<view class="title">审核意见：</view>
					<view class="text">
						<textarea type="text" placeholder="请填写审核意见" :auto-height="true" maxlength="50" v-model="viewParams.review_note" />
					</view>
				</view>
				<view class="btn">
					<view class="b" @click="showPop = false">
						取消
					</view>
					<view class="a" @click="handleCommit">
						确定
					</view>
				</view>
			</view>
		</up-popup>
		<bc-picker  cancelText="取消" keyName="name"
			@cancel="isShow = false" @commit="handleConfirm" :show="isShow" :columns="salespersonList"
			@close="isShow = false"></bc-picker>
    </view>
</template>

<script setup>
	import {
		companySettleInList,
		companySettleInReview,
		employeeList
	} from '@/api/home.js'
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
		order_by: "review_time",
		page: 1,
		size: 20,
		key_word: "",
		review_status: ''
	})
	const tabList = ref([
		{ name: '全部', id: '' },
		{ name: '待审核', id: '0' },
		{ name: '通过', id: '1' },
		{ name: '未通过', id: '2' }
	])
	const showPop = ref(false)
	const viewParams = ref({
		company_id: '',
		review_status: 1,
		review_note: '',
		review_user_id: ''
	})
	const salespersonList = ref([])
	const isShow = ref(false)
	const employeeName = ref('')
	
	onLoad(() =>{
		statusBarHeight.value = uni.getSystemInfoSync()['statusBarHeight']
		getOrderGoodsList()
		handleGetSalesperson()
	})
	
	const handlePerview = ((url) =>{
		uni.previewImage({
			urls: [url]
		});
	})
	
	const handleApply = ((item) =>{
		viewParams.value.review_status = 1
		viewParams.value.review_note = ''
		viewParams.value.review_user_id = ''
		employeeName.value = ''
		viewParams.value.company_id = item.company_id
		showPop.value = true
	})
	
	const handleCommit = (() =>{
		if(!viewParams.value.review_user_id){
			uni.$u.toast('请选择员工');
			return
		}
		uni.showLoading({
			title: '操作中',
			mask: true
		})
		companySettleInReview(viewParams.value).then(() => {
			uni.$u.toast('操作成功');
		    showPop.value = false;
		    handleSearch();
		}).catch(err => {
			uni.$u.toast(err.msg);
		}).finally(() =>{
			uni.hideLoading()
		})
	})
	
	const handleSearch = (() =>{
		applyList.value = []
		params.page = 1
		getOrderGoodsList()
	})
	
	const handleChange = ((e) =>{
		applyList.value = []
		params.page = 1
		params.review_status = e.id
		if(e.id === '0'){
			params.order_by = 'review_upload_time'
		}else{
			params.order_by = 'review_time'
		}
		getOrderGoodsList()
	})
	
	// 获取数据
	const getOrderGoodsList = (() => {
		loadStatus.value = 'loading'
		companySettleInList(params).then(res => {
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
			getOrderGoodsList()
		}, 100);
	})
	const handleGetSalesperson = (() =>{
		employeeList({
			company_id: 18,
			status: 1,
			desc: "123",
			order_by: "id",
			role_template: 5,
			page: 1,
			size: 1000,
			keyword: "",
		}).then(res => {
			salespersonList.value = res.list
			salespersonList.value.pop()
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
	
	const handleConfirm = ((e) =>{
		employeeName.value = e.name
		viewParams.value.review_user_id = e.user_id
		isShow.value = false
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
		}
		.tabs{
			height: 70rpx;
			background-color: #fff;
			border-bottom: 1rpx solid #f0f3f8;
			::v-deep .u-tabs__wrapper__nav__item{
				width: 50%;
				height: 70rpx !important;
				font-size: 30rpx !important;
			}
		}
		.content{
			width: 100%;
			.list{
				padding: 0rpx 20rpx;
				box-sizing: border-box;
				.item {
					margin-top: 15rpx;
					padding: 20rpx;
					color: #333;
					background-color: #fff;
					border-radius: 20rpx;
					.info {
						padding: 0rpx 10rpx;
						display: flex;
						
						width: 100%;
						font-size: 28rpx;
						color: #92959b;
						
						.info_content{
							flex: 1;
							.info_item{
								margin-bottom: 5rpx;
								display: flex;
								width: 100%;
								view:nth-child(1){
								}
								view:nth-child(2){
									flex: 1;
									color: #333;
								}
								image{
									width: 30%;
									height: 150rpx;
								}
							}
						}
					}
					.btns{
						margin-top: 20rpx;
						display: flex;
						align-items: center;
						justify-content: flex-end;
						width: 100%;
						view{
							margin-left: 20rpx;
							padding: 5rpx 35rpx;
							font-size: 26rpx;
							color: #484848;
							border-radius: 5rpx;
							border: 1px solid #bbbbbb;
						}
					}
				}
			}
		}
	
	    .pop{
	    	padding: 30rpx 40rpx 20rpx;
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
					input{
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
	    		justify-content: space-between;
	    		width: 100%;
	    		height: 70rpx;
	    		font-size: 28rpx;
	    		view{
	    			padding: 10rpx 20rpx;
	    			width: 48%;
	    			border-radius: 10rpx;
	    			text-align: center;
	    		}
	    		.a{
	    			background-color: #FFFFFF;
	    			color: #00a0ac;
	    			border: 1rpx solid #00a0ac;
	    		}
	    		.b{
	    			background-color: #FFFFFF;
	    			color: #f56c6c;
	    			border: 1rpx solid #f56c6c;
	    		}
	    	}
	    }
	}
</style>