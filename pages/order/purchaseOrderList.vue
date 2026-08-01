<template>
	<view class='box'>
		<view class="header" :style="{paddingTop: statusBarHeight + 'px'}">
			<view class="info">
				<view class="back" @click="goBack">
					<u-icon name="arrow-left" color="#92959b" size="36rpx"></u-icon>
				</view>
				<view class="btn">
					<view class="btn_item" style="font-size: 16px;">
						{{type === 'boss' ? '进货订单老板审核' : type === 'manager' ? '进货订单部门经理审核' : '进货订单财务审核'}}
					</view>
				</view>
				<view class="right"></view>
			</view>
			<view class="tabs">
				<up-tabs :list="tabList" lineWidth="30" lineColor="#f56c6c" 
				    @change="handleChangeTab"
				    :current="activeTab"
				    :activeStyle="{
				        color: '#303133',
				        fontWeight: 'bold',
						fontSize: '30rpx'
				    }" :inactiveStyle="{
				        color: '#606266',
						fontSize: '30rpx'
				    }" itemStyle="padding-left: 15px; padding-right: 15px; height: 34px;">
				</up-tabs>
			</view>
			<view class="search">
				<up-search shape="square" placeholder="订单号/客户名称" v-model="params.keyword" @custom="handleSearch" @search="handleSearch"></up-search>
			</view>
		</view>
		<!-- 占位 -->
		<view :style="{width: '100%',height: `calc(240rpx + ${statusBarHeight+'px'})`}"></view>
		<view class="content">
			<swiper class="swiper" :style="{ 'height': `calc(100vh - ${statusBarHeight}px - 240rpx)`}"
				@change="handleChangeSwiper" :current="activeTab" :duration="300" previous-margin="0">
				<swiper-item v-for="(item, index) in tabList" :key="item.key">
					<scroll-view scroll-y="true" :style="{ 'height': `calc(100vh - ${statusBarHeight}px - 240rpx)`}"
						:scroll-top="scrollTop" 
						@scrolltolower="handleLoad" 
						refresher-background="#f0f3f8">
						<view class="item" v-for="(item,index) in orderData" :key="item.order_id"
							@click="toDetail(item.order_id)">
							<view class="num">
								<text>订单编号：{{item.order_code}}</text>
								<text v-if="type === 'boss'" class="list_type" :style="{color: item.boss_review_status === 1 ? '' : item.boss_review_status === 2 ? '#03db6c' : 'red'}">{{item.boss_review_status_info}}</text>
								<text v-else-if="type === 'manager'" class="list_type" :style="{color: item.review_status === 1 ? '' : item.review_status === 2 ? '#03db6c' : 'red'}">{{item.review_status_info}}</text>
								<text v-else class="list_type" :style="{color: item.finance_review_status === 1 ? '' : item.finance_review_status === 2 ? '#03db6c' : 'red'}">{{item.finance_review_status_info}}</text>
							</view>
							<view class="name">
								<text>品牌经理：</text>
								<text style="color: #f56c6c;">{{item.brand_manager_info.name}}</text>
							</view>
							<view class="name" v-if="item.finance_review_status === 3">
								<text>财务拒绝原因：</text>
								<text style="color: #f56c6c;">{{item.finance_review_note}}</text>
							</view>
							<view class="name" v-if="item.boss_review_status === 3">
								<text>老板拒绝原因：</text>
								<text style="color: #f56c6c;">{{item.boss_review_note}}</text>
							</view>
							<view class="name">
								物流单号：{{item.order_info}}
							</view>
							<view class="name">
								供&ensp;应&ensp;商：{{item.supplier_name}}
							</view>
							<view class="name">
								供应商账户信息：{{item.payment_note}}
							</view>
							<view class="name">
								总&ensp;金&ensp;额：{{item.order_sale_price}}元
							</view>
							<view class="time">
								支付状态：{{item.order_pay_status_info}}
							</view>
							<view class="time">
								订单状态：{{item.status_info}}
							</view>
							<view class="name">
								开单日期：{{item.order_create_time}}
							</view>
							<view class="btn" v-if="type === 'boss' && item.boss_review_status == 1">
								<view style="background-color: #f56c6c;border: 1rpx solid #f56c6c;" @click.stop="handleReview(item, 3)">
									拒绝
								</view>
								<view class="" @click.stop="handleReview(item, 2)">
									同意
								</view>
							</view>
							<view class="btn" v-if="type === 'finance' && item.finance_review_status == 1">
								<view style="background-color: #f56c6c;border: 1rpx solid #f56c6c;" @click.stop="handleReview(item, 3)">
									拒绝
								</view>
								<view class="" @click.stop="handleReview(item, 2)">
									同意
								</view>
							</view>
							<view class="btn" v-if="type === 'manager' && item.review_status == 1">
								<view style="background-color: #f56c6c;border: 1rpx solid #f56c6c;" @click.stop="handleReview(item, 3)">
									拒绝
								</view>
								<view class="" @click.stop="handleReview(item, 2)">
									同意
								</view>
							</view>
						</view>
						<bc-loadmore :status="loadStatus" iconColor="#f56c6c" bgColor="#f3f4f6"></bc-loadmore>
					</scroll-view>
				</swiper-item>
			</swiper>
		</view>
		<up-popup :show="showPop" mode="center">
			<view class="pop">
				<view :style="{color: reviewData.status === 2 ? '#00a0ac' : '#f56c6c', textAlign: 'center', marginBottom: '20rpx', fontSize: '32rpx'}">
					{{reviewData.status === 2 ? '同意审批' : '拒绝审批'}}
				</view>
				<view class="cell">
					<view class="title">订单&emsp;编号：</view>
					<view class="text">{{reviewData.order}}</view>
				</view>
				<view class="cell">
					<view class="title">赊销&emsp;额度：</view>
					<view class="text">{{reviewData.credit_sales}} 元</view>
				</view>
				<view class="cell">
					<view class="title">已使用额度：</view>
					<view class="text">{{reviewData.total_amount}} 元</view>
				</view>
				<view class="cell">
					<view class="title">剩余&emsp;额度：</view>
					<view class="text">{{reviewData.credit_sales - reviewData.total_amount}} 元</view>
				</view>
				<view class="cell">
					<view class="title">备&emsp;&emsp;注：</view>
					<view class="text">
						<textarea type="text" placeholder="备注" :auto-height="true" maxlength="50" v-model="reviewData.note" />
					</view>
				</view>
				<view class="btn">
					<view :class="[reviewData.status === 2 ? 'a' : 'b']" @click="showPop = false">
						取消
					</view>
					<view class="" :style="{backgroundColor: reviewData.status === 2 ? '#00a0ac' : '#f56c6c'}" @click="handleCommit">
						确认审批
					</view>
				</view>
			</view>
		</up-popup>
	</view>
</template>

<script setup>
	import { throttle, debounce } from "@/utils/tools.js"
	import { loginStore } from '@/store/login.js'
	const loginInfo = loginStore()
	const {
		isLogin,
		userInfo
	} = storeToRefs(loginInfo)
	
	import { 
		purchaseOrderList,
		purchaseOrderReview,
		creditSalesReport
	} from "@/api/order.js"
	import {
		merchantMyCustomerList
	} from '@/api/customer.js'
	const statusBarHeight = ref(0)
	const scrollTop = ref(0)
	const activeTab = ref(0)
	const loadStatus = ref('loading')
	const orderData = ref([])
	const tabList = ref([{
		key: 0,
		name: '全部',
	}, {
		key: 1,
		name: '未处理',
	}, {
		key: 2,
		name: '已通过'
	}, {
		key: 3,
		name: '未通过'
	}])
	const params = reactive({
        keyword: "",
        status: "1",
        boss_review_status: 0,
		finance_review_status: 0,
		review_status: 0,
        page: 1,
        size: 20,
        company_id: "",
        start_date: "",
        end_date: "",
        desc: "123",
        order_by: "",
        supplier_id: "",
        role_template: 7
    })
	const type = ref('')
	const showPop = ref(false)
	const reviewData = ref({
		status: 2,
		order: '',
		note: '',
		credit_sales: 0,
		total_amount: 0,
	})

	onLoad((options) => {
		statusBarHeight.value = uni.getSystemInfoSync()['statusBarHeight'];
		params.company_id = userInfo.value.user_company_id
		// 判断是老板身份还是财务身份
		type.value = options.type
		if(type.value === 'boss'){
			params.finance_review_status = 2
			params.review_status = 2
		}else if(type.value === 'finance'){
			params.review_status = 2
		}
		getOrder()
	})
	
	onShow(() =>{
		uni.$on('editReview', (data) => {
			handleSearch()
		})
	})
	
	onUnload(() =>{
		uni.$off('editReview');
	})
	
	// 返回
	const goBack = (() =>{
		uni.navigateBack()
	})
	
	const handleSearch = (() =>{
		params.page = 1
		orderData.value = []
		getOrder()
	})
	
	// 切换tabs
	const handleChangeTab = debounce((e) =>{
		activeTab.value = e.index
	},300)
	
	// 切换tabs
	const handleChangeSwiper = debounce((e) => {
		activeTab.value = e.detail.current
		orderData.value = []
		params.page = 1
		if(type.value === 'boss'){
			params.boss_review_status = activeTab.value
		}else if(type.value === 'manager'){
			params.review_status = activeTab.value
		}else{
			params.finance_review_status = activeTab.value
		}
		getOrder()
	},300)
	
	const toDetail = ((id) =>{
		uni.navigateTo({
			url: `/pages/order/purchaseOrderDetail?id=${id}&type=${type.value}`
		})
	})
	
	const getOrder = (() =>{
		loadStatus.value = 'loading'
		purchaseOrderList(params).then((res) => {
			if (params.page == 1) {
				orderData.value = res.list
			} else {
				orderData.value = [...orderData.value, ...res.list]
			}
			if (orderData.value.length === 0) {
				loadStatus.value = 'empty';
			} else if (res.list.length < params.size) {
				loadStatus.value = 'nomore';
			} else if (res.count === orderData.value.length) {
				loadStatus.value = 'nomore';
			} else {
				loadStatus.value = 'loadmore';
			}
		}).catch(err =>{
			uni.$u.toast(err.msg);
		})
	})
	
	const handleLoad = (() =>{
		if (loadStatus.value != 'loadmore') {
			return false
		}
		loadStatus.value = 'loading'
		params.page += 1
		setTimeout(() => {
			getOrder()
		}, 100);
	})
	
	const handleReview = ((item, index) =>{
		uni.showLoading({
			title: '加载中',
			mask: true
		})
		reviewData.value.order = item.order_code
		reviewData.value.id = item.order_id
		reviewData.value.status = index
		// 如果是财务审核则需要获取业务员的
		creditSalesReport({
			company_id: userInfo.value.user_company_id,
			user_id: item.create_by,
			year: item.c_time.split('-')[0],
		}).then(res => {
			if(res && res.length > 0){
				reviewData.value.credit_sales = res[0].credit_sales
				reviewData.value.total_amount = res[0].total_amount
			}else{
				uni.$u.toast('赊销额度查询失败');
			}
			showPop.value = true
		}).catch(err =>{
			uni.$u.toast(err.msg);
		}).finally(() =>{
			uni.hideLoading()
		})
	})
	
	const handleCommit = (() =>{
		purchaseOrderReview({
			order_id: reviewData.value.id,
			review_type: type.value === 'boss' ? 1 : type.value === 'manager' ? 3 : 2,
			status: reviewData.value.status,
			boss_review_note: type.value === 'boss' ? reviewData.value.note : '',
			finance_review_note: type.value === 'finance' ? reviewData.value.note : '',
			review_note: type.value === 'manager' ? reviewData.value.note : ''
		}).then(res => {
			uni.$u.toast('操作成功');
			showPop.value = false
			reviewData.value.note = ''
			handleSearch()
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
	.box {
		font-size: 28rpx;

		.header {
			position: fixed;
			left: 0;
			top: 0;
			width: 100%;
			height: 240rpx;
			background-color: #fff;
			z-index: 9;
		
			.info {
				padding: 15rpx 20rpx;
				display: flex;
				align-items: center;
				justify-content: space-between;
				width: 100%;
				height: 90rpx;
				background-color: #fff;
		
				.back {
					width: 50rpx;
					font-size: 34rpx;
					font-weight: bold;
				}
		
				.right {
					width: 50rpx;
				}
		
				.btn {
					display: flex;
					align-items: center;
					height: 60rpx;
				}
			}
			.tabs{
				height: 70rpx;
				background-color: #fff;
				::v-deep .u-tabs__wrapper__nav__item{
					width: 16.6%;
					height: 70rpx !important;
					font-size: 30rpx !important;
				}
				
				.customer{
					padding: 20rpx;
					display: flex;
					align-items: center;
					flex-wrap: wrap;
					font-size: 28rpx;
					.customer_item{
						padding: 10rpx 20rpx;
					}
				}
			}
			.search{
				padding: 0rpx 30rpx;
				display: flex;
				align-items: center;
				width: 100%;
				height: 80rpx;
				background-color: #fff;
			}
		}
		
		.content{
			.swiper{
				.item{
					margin-top: 15rpx;
					padding: 20rpx 25rpx;
					background-color: #FFFFFF;
					.num {
						font-size: 28rpx;
						display: flex;
						justify-content: space-between;
							
						.list_type {
							color: $theme-color;
						}
					}
					.name,
					.count,
					.money,
					.time {
						font-size: 26rpx;
						color: #515256;
						margin-top: 10rpx;
					}
					.btn{
						margin-top: 20rpx;
						display: flex;
						align-items: center;
						justify-content: flex-end;
						width: 100%;
						view{
							margin-left: 20rpx;
							padding: 8rpx 30rpx;
							font-size: 26rpx;
							color: #484848;
							border-radius: 5rpx;
							border: 1px solid $theme-color;
							background-color: $theme-color;
							color: #fff;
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
	    		color: #fff;
	    		/* background-color: $theme-color; */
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