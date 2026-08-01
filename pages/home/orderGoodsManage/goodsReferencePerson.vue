<template>
    <view class='box'>
        <bc-title title="绑定商品推荐人列表" :border="false"></bc-title>
		<view class="search">
			<view class="item">
				<up-search placeholder="商品名称" v-model="params.key_word" height="60rpx" shape="square" @search="handleSearch" @custom="handleSearch"></up-search>
			</view>
		</view>
		<view class="content">
			<scroll-view 
			    @scrolltolower="handleLoad"
			    scroll-y="true"
				class="list"
			    :style="{height: `calc(100vh - ${statusBarHeight + 44}px - 90rpx)`}">
				<view class="item" v-for="(item, index) in goodsList" :key="item.id">
					<view class="title">
						<text class="bc-line-2">{{item.goods_name}}</text>
					</view>
					<view class="info">
						<view class="img">
							<bc-image :src="item.goods_image" width="80" height="80" radius="10"></bc-image>
						</view>
						<view class="info_content">
							<view class="info_item" v-if="item.goods_brand">
								<view>商品品牌：</view>
								<view>{{item.goods_brand}}</view>
							</view>
							<view class="info_item" v-if="item.goods_unit">
								<view>商品单位：</view>
								<view>{{item.goods_unit ? (item.goods_unit + (item.goods_unit_name && item.goods_unit_name.length > 2 ? item.goods_unit_name.slice(0,item.goods_unit_name.indexOf('/')) : '') + ' x ' + (item.goods_unit_scale + item.goods_spec)) : ''}}</view>
							</view>
							<view class="info_item">
								<view>订单单号：</view>
								<view>{{item.order_info.order_no}}</view>
							</view>
							<view class="info_item">
								<view>买家名称：</view>
								<view>{{item.order_info.buyer_name}}</view>
							</view>
							<view class="info_item" @click="handleCall(item.order_info.buyer_phone)">
								<view>买家电话：</view>
								<view>{{item.order_info.buyer_phone}}</view>
							</view>
							<view class="info_item">
								<view>买家地址：</view>
								<view>{{item.order_info.buyer_address}}</view>
							</view>
						</view>
					</view>
					<view class="btns">
						<view class="" @click="handleClick(item)">
							绑定销售经理
						</view>
					</view>
				</view>
				<bc-loadmore :status="loadStatus" iconColor="#f56c6c" bgColor=""></bc-loadmore>
			</scroll-view>
		</view>
		<up-popup :show="showPop" mode="center">
			<view class="pop">
				<view class="cell">
					<view class="title bc-must-form">订单编号：</view>
					<view class="text" @click="isShow = true">
						{{viewParams.order_no}}
					</view>
				</view>
				<view class="cell">
					<view class="title bc-must-form">商品名称：</view>
					<view class="text" @click="isShow = true">
						{{viewParams.goods_name}}
					</view>
				</view>
				<view class="cell">
					<view class="title bc-must-form">销售经理：</view>
					<view class="text" @click="isShow = true">
						<input disabled type="text" placeholder="请选择销售经理" style="pointer-events: none;" v-model="employeeName" />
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
	import { pageSkipCheck } from '@/utils/tools.js'
	import {
		merchantMallOrderGoodsWithoutSalesManager,
		salesGoodsManagerUpdateByOrder
	} from '@/api/order.js'
	import {
		employeeList
	} from '@/api/home.js'
	import { loginStore } from '@/store/login.js'
	const loginInfo = loginStore()
	const {
		userInfo
	} = storeToRefs(loginInfo)
	
    const statusBarHeight = ref('')
	const loadStatus = ref('loading')
	const goodsList = ref([])
	const params = reactive({
		desc: "yes",
		order_by: "id",
		page: 1,
		size: 20,
		key_word: "",
	})
	const showPop = ref(false)
	const viewParams = ref({
		goods_name: '',
		order_no: '',
		goods_id: '',
		order_id: '',
		sales_manager_id: ''
	})
	const salespersonList = ref([])
	const isShow = ref(false)
	const employeeName = ref('')
	
	onLoad(() =>{
		statusBarHeight.value = uni.getSystemInfoSync()['statusBarHeight']
		getOrderGoodsList()
		handleGetSalesperson()
	})
	
	const handleSearch = (() =>{
		goodsList.value = []
		params.page = 1
		getOrderGoodsList()
	})
	
	const handleClick = ((item) =>{
		viewParams.value.goods_name = item.goods_name
		viewParams.value.order_no = item.order_info.order_no
		viewParams.value.goods_id = item.goods
		viewParams.value.order_id = item.order
		viewParams.value.sales_manager_id = ''
		employeeName.value = ''
		showPop.value = true
	})
	
	const handleCommit = (() =>{
		if(!viewParams.value.sales_manager_id){
			uni.$u.toast('请选择销售经理');
			return
		}
		uni.showLoading({
			title: '操作中',
			mask: true
		})
		salesGoodsManagerUpdateByOrder(viewParams.value).then(() => {
			uni.$u.toast('操作成功');
		    showPop.value = false;
		    handleSearch();
		}).catch(err => {
			uni.$u.toast(err.msg);
		}).finally(() =>{
			uni.hideLoading()
		})
	})
	
	// 获取数据
	const getOrderGoodsList = (() => {
		loadStatus.value = 'loading'
		merchantMallOrderGoodsWithoutSalesManager(params).then(res => {
			if (params.page == 1) {
				goodsList.value = res.list
			} else {
				goodsList.value = [...goodsList.value, ...res.list]
			}
			if (goodsList.value.length === 0) {
				loadStatus.value = 'empty';
			} else if (res.list.length < params.size) {
				loadStatus.value = 'nomore';
			} else if (res.count === goodsList.value.length) {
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
		viewParams.value.sales_manager_id = e.user_id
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
					.title{
						display: flex;
						justify-content: space-between;
						align-items: center;
						margin-bottom: 15rpx;
						font-size: 28rpx;
						padding-bottom: 10rpx;
						border-bottom: 1rpx solid #f8f8f8;
						text{
							flex: 1;
						}
						view{
							margin-left: 50rpx;
							display: flex;
							align-items: center;
							font-size: 24rpx;
							color: #92959b;
						}
					}
								
					.info {
						padding: 0rpx 10rpx;
						display: flex;
						
						width: 100%;
						font-size: 28rpx;
						color: #92959b;
						
						.info_content{
							margin-left: 20rpx;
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