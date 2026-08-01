<template>
    <view class='box'>
        <!-- <bc-title title="商品库" :border="false" rightBtn="我的商品" @rightClick="handleGo"></bc-title> -->
		<bc-title title="公司商品库" :border="false"></bc-title>
		<view class="search">
			<view class="item">
				<up-search placeholder="商品名称" v-model="params.keyword" height="60rpx" shape="square" @search="handleSearch" @custom="handleSearch"></up-search>
			</view>
		</view>
		<view class="content">
			<view class="left" :style="{height: `calc(100vh - ${statusBarHeight + 44}px - 90rpx)`}">
				<view :class="['left_item', classifyIndex === index ? 'left_active' : '']" v-for="(item, index) in classifyList" :key="item.id" @click="handleClickClassify(item, index)">
					{{item}}
				</view>
			</view>
			<view class="right">
				<scroll-view
				    @scrolltolower="handleLoad"
				    scroll-y="true"
					class="right_list"
				    :style="{height: `calc(100vh - ${statusBarHeight + 44}px - 90rpx)`}">
					<view class="right_item" v-for="(item, index) in myGoodsList" :key="item.goods_id" @click="handleGoGoods(item.goods_id)">
						<view class="info">
							<view class="img">
								<bc-image :src="item.goods_image" width="140" height="140" radius="0"></bc-image>
							</view>
							<view class="info_content">
								<view class="cell">
									<view class="">
										名称：
									</view>
									<view class="">
										{{item.goods_name}}
									</view>
								</view>
								<view class="cell">
									<view class="">
										宝乡通价：
									</view>
									<view class="price">
										￥{{item.goods_web_price}}
									</view>
								</view>
								<!-- <view class="cell">
									<view class="">
										宝秤农资价：
									</view>
									<view class="price">
										￥{{item.goods_sale_price}}
									</view>
								</view> -->
								<view class="cell" v-if="item.goods_unit">
									<view class="">
										规格：
									</view>
									<view class="">
										{{item.goods_unit ? (item.goods_unit + (item.goods_unit_name && item.goods_unit_name.length > 2 ? item.goods_unit_name.slice(0,item.goods_unit_name.indexOf('/')) : '') + ' x ' + (item.goods_unit_scale + item.goods_spec)) : ''}}
									</view>
								</view>
								<view class="cell" v-if="item.warehouse_info.length > 0">
									<view class="">
										库存：
									</view>
								</view>
							</view>
						</view>
						<view class="warehouse" v-if="item.warehouse_info.length > 0">
							<view class="" v-for="it in item.warehouse_info" :key="it.warehouse_id">
								<view class="">
									{{it.warehouse_name}}：{{it.warehouse_stock}}{{item.goods_spec ? `${item.goods_spec.split('/')[0]}` : ''}}
									<text v-if="it.warehouse_stock">
										({{parseInt(Number(it.warehouse_stock) / Number(item.goods_unit_scale)) ? parseInt(Number(it.warehouse_stock) / Number(item.goods_unit_scale)) : 0}}{{item.goods_unit_scale || item.goods_unit_scale == '0' ? '件' : ''}}{{(it.warehouse_stock % item.goods_unit_scale) ? (it.warehouse_stock % item.goods_unit_scale + (item.goods_unit_name ? item.goods_unit_name.slice(item.goods_unit_name.indexOf('/')+1) : '')) : ''}})
									</text>
								</view>
							</view>
						</view>
						<view class="btn">
							<view class="" @click.stop="handleSelectGoods(item.goods_id)">
								<up-icon name="plus-circle-fill" color="#ff5301" size="50rpx"></up-icon>
							</view>
						</view>
					</view>
					<bc-loadmore :status="loadStatus" iconColor="#f56c6c" bgColor="#fff"></bc-loadmore>
				</scroll-view>
			</view>
		</view>
		<up-popup :show="showUnit" mode="center" @close="handleClose">
			<view class="pop">
				<view class="name">
					请选择要添加的规格商品
				</view>
				<view class="list">
					<checkbox-group @change="checkboxChange">
						<view class="item">
							<view class="img">
								<bc-image :src="unitData[0].main_goods_image" width="80" height="80" radius="10"></bc-image>
							</view>
							<view class="info">
								{{unitData[0].main_spec_name}}
							</view>
							<view class="icon">
								<checkbox iconColor="#ff4500" :value="unitData[0].main_goods_id"></checkbox >
							</view>
						</view>
					    <view class="item" v-for="(item,index) in unitData" :key="index">
					    	<view class="img">
					    		<bc-image :src="item.spec_goods_image" width="80" height="80" radius="10"></bc-image>
					    	</view>
					    	<view class="info">
					    		{{item.spec_name}}
					    	</view>
					    	<view class="icon">
					    		<checkbox iconColor="#ff4500" :value="item.spec_goods_id"></checkbox >
					    	</view>
					    </view>
					</checkbox-group>
				</view>
				<view class="btns" @click="handleMoreSelectGoods" style="background-color: orangered;">
					添加至我的商品
				</view>
			</view>
		</up-popup>
    </view>
</template>

<script setup>
	import { pageSkipCheck } from '@/utils/tools.js'
	import {
		loginStore
	} from '@/store/login.js'
	const loginInfo = loginStore()
	const {
		userInfo
	} = storeToRefs(loginInfo)
	
	import {
		merchantEmployeeGoodsCreate,
		merchantEmployeeGoodsCreateBatch
	} from '@/api/customer.js'
	import {
		mallCategoryList,
		employeeGoodsLibraryList,
		goodsSpecList
	} from '@/api/home.js' 
	
    const statusBarHeight = ref('')
	const loadStatus = ref('loading')
	const myGoodsList = ref([])
	const params = reactive({
		shop_id: "",
		company_id: "",
		customer_id: "",
		employee_id: "",
		category_name: "",
		page: 1,
		size: 20,
		desc: "123",
		order_by: "id",
		keyword: "",
		role_template : 7
	})
	const classifyList = ref(['全部'])
	const classifyIndex = ref(0)
	const showUnit = ref(false)
	const unitData = ref([])
	const checkData = ref([])
	
	onLoad(() =>{
		statusBarHeight.value = uni.getSystemInfoSync()['statusBarHeight']
		getMallCategoryList()
		params.company_id = userInfo.value.user_company_id
		params.shop_id = userInfo.value.shop_id
		params.employee_id = userInfo.value.user_id
	})
	
	onShow(() =>{
		uni.$on('editApply', (data) => {
			params.page = 1
			getMyGoodsList()
		})
	})
	
	onUnload(() =>{
		uni.$off('editApply');
	})
	
	const handleSelectGoods = ((id) =>{
		if(pageSkipCheck('从商品库导入', 'btn', '导入商品')){
			goodsSpecList({
			    desc: "yes",
			    order_by: "id",
			    page: 1,
			    size: 10000,
			    main_goods_id: id,
			    keyword: ""
			}).then(res =>{
				if(res && res.length > 0){
					unitData.value = res
					showUnit.value = true
				}else{
					merchantEmployeeGoodsCreate({
						employee_id: userInfo.value.user_id,
						goods_id: id,
						is_default: 1,
						role_template : 7
					}).then(res => {
						uni.$u.toast('商品添加成功');
					}).catch(err => {
						uni.$u.toast(err.msg);
					})
				}
			}).catch(err => {
				uni.$u.toast(err.msg);
			})
		}
	})
	
	const handleClose = (() =>{
		showUnit.value = false
		unitData.value = []
		checkData.value = []
	})
	
	const checkboxChange = ((e) =>{
		checkData.value = e.detail.value
	})
	
	const handleMoreSelectGoods = (() =>{
		if(checkData.value.length <= 0){
			uni.$u.toast('请选择商品规格');
			return
		}
		merchantEmployeeGoodsCreateBatch({
			employee_id: userInfo.value.user_id,
			goods_id_list: checkData.value,
			is_default: 1,
			role_template : 7
		}).then(res => {
			uni.$u.toast('商品添加成功');
			handleClose()
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
	
	const handleGo = (() =>{
		uni.navigateTo({
			url: "/pages/home/productManage/index"
		})
	})
	
	const handleGoGoods = ((id) =>{
		uni.navigateTo({
			url: `/pages/goods/goodsDetail?id=${id}&companyId=${userInfo.value.user_company_id}`
		})
	})
	
	const handleSearch = (() =>{
		myGoodsList.value = []
		params.page = 1
		getMyGoodsList()
	})
	
	const handleClickClassify = ((item, index) =>{
		if(item === '全部'){
			params.category_name = ''
		}else{
			params.category_name = item
		}
		classifyIndex.value = index
		params.page = 1
		myGoodsList.value = []
		getMyGoodsList()
	})
	
	// 获取数据
	const getMyGoodsList = (() => {
		loadStatus.value = 'loading'
		employeeGoodsLibraryList(params).then(res => {
			if (params.page == 1) {
				myGoodsList.value = res.list
			} else {
				myGoodsList.value = [...myGoodsList.value, ...res.list]
			}
			if (myGoodsList.value.length === 0) {
				loadStatus.value = 'empty';
			} else if (res.list.length < params.size) {
				loadStatus.value = 'nomore';
			} else if (res.count === myGoodsList.value.length) {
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
			getMyGoodsList()
		}, 100);
	})
	
	const getMallCategoryList = (() =>{
		mallCategoryList({
			company_id: userInfo.value.user_company_id
		}).then(res => {
			classifyList.value = [...classifyList.value, ...res]
			getMyGoodsList()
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
		}
		.tabs{
			height: 70rpx;
			background-color: #fff;
			border-bottom: 1rpx solid #f0f3f8;
		}
		.content{
			display: flex;
			width: 100%;
			font-size: 28rpx;
			.left{
				width: 25vw;
				overflow-y: scroll;
				.left_item{
					padding: 45rpx 10rpx;
					width: 100%;
					text-align: center;
				}
				.left_active{
					color: #fba115;
					background-color: #fff;
				}
			}
			.right{
				width: 75vw;
				background-color: #fff;
				.right_list{
					width: 75vw;
					padding: 0rpx 10rpx 0rpx 20rpx;
					box-sizing: border-box;
					.right_item{
						padding: 20rpx 0rpx 10rpx;
						border-bottom: 1rpx solid #f3f4f6;
						.info{
							display: flex;
							.img{
								margin-right: 10rpx;
							}
							.info_content{
								font-size: 28rpx;
								color: #333;
								flex: 1;
								.cell{
									display: flex;
									view:nth-child(2){
										flex: 1;
									}
									.price{
										font-size: 30rpx;
										color: orangered;
									}
									.cell_warehouse{
										padding: 5rpx;
										background-color: #f0f3f8;
										flex: 1;
									}
								}
							}
						}
						.warehouse{
							margin: 5rpx 0rpx;
							padding: 5rpx 10rpx;
							background-color: #f0f3f8;
							color: #333;
						}
						.btn{
							padding: 0rpx 10rpx;
							display: flex;
							justify-content: flex-end;
							view{
								padding-left: 20rpx;
							}
						}
					}
				}
			}
		}
		.pop {
			padding: 40rpx;
			padding-top: 20rpx;
			width: 80vw;
			box-sizing: border-box;
			.name{
				padding: 10rpx 0rpx;
				font-size: 28rpx;
				border-bottom: 1rpx solid #f3f4f6;
			}
			.list{
				padding-bottom: 50rpx;
				margin: 20rpx 0rpx;
				max-height: 500rpx;
				font-size: 28rpx;
				overflow-y: scroll;
				.item{
					margin-bottom: 15rpx;
					display: flex;
					align-items: center;
					justify-content: space-between;
					.img{
						margin-right: 15rpx;
					}
					.info{
						flex: 1;
						margin-right: 20rpx;
					}
				}
			}
			.btns{
				margin-top: 10rpx;
				width: 100%;
				height: 80rpx;
				line-height: 80rpx;
				text-align: center;
				color: #fff;
				background-color: #00a0ac;
				border-radius: 20rpx;
				font-size: 28rpx;
			}
		}
	}
</style>