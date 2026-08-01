<template>
	<view class="box">
		<bc-title title="线下销售单出库" :text="ckName ? ('(' + ckName + ')') : ''" :showBack="true" :rightBtn="showTime ? '取消筛选' : '时间筛选'"
			@rightClick="handleRightClick"></bc-title>
		<view class="top">
			<view class="time" v-show="showTime">
				<view class="time_btn">
					<view :class="[timeIndex === 0 ? 'active_time' : '']" @click="handleTime(0)">
						本月
					</view>
					<view :class="[timeIndex === 1 ? 'active_time' : '']" @click="handleTime(1)">
						上月
					</view>
					<view :class="[timeIndex === 2 ? 'active_time' : '']" @click="handleTime(2)">
						自定义
					</view>
				</view>
				<view class="time_other" v-show="timeIndex === 2">
					{{params.start_date}} 至 {{params.end_date}} <text @click="handleChangeTime">修改</text>
				</view>
			</view>
			<view class="tabs">
				<view :class="['tabs_item', tabIndex === index ? 'active_tabs' : '']" v-for="(item, index) in tabList"
					:key="item.id" @click="handleTabs(item, index)">
					{{item.name}}
				</view>
			</view>
			<view class="search">
				<u-search placeholder="请输入订单号/物流单号/商品名称" v-model="params.keyword" @custom="handleSearch" @search="handleSearch"
					:showAction="true" actionText="搜索" shape="square"></u-search>
				<view class="search_btn" @click="handleClickInput">
					仓库
				</view>
			</view>
		</view>
		<view class="content">
			<scroll-view scroll-y="true"
				:style="{ 'height': `calc(100vh - ${statusBarHeight + 44}px - 170rpx - ${!showTime ? '0rpx' : timeIndex === 2 ? '100rpx' : '50rpx'})`}"
				@scrolltolower="handleLoad">
				<view class="item" v-for="item in orderList" :key="item.id" @click="handleDetail(item.id)">
					<view class="num">
						<text>订单编号：{{item.order_code}}</text>
						<text v-show="item.order_goods_status == 3" class="list_type">已出库</text>
						<text v-show="item.order_goods_status == 4" class="list_type">部分出库</text>
					</view>
					<view class="name">
						销售仓库：{{item.warehouse_name}}
					</view>
					<view class="name">
						客户名称：{{item.buyer_name}}
					</view>
					<view class="name">
						客户地址：{{item.buyer_name + item.buyer_phone + item.buyer_province + item.buyer_city + item.buyer_area + item.buyer_address}}
					</view>
					<view class="time">
						下单时间：{{item.c_time}}
					</view>
					<view class="time">
						订单备注：{{item.order_info}}
					</view>
					<view class="btn">
						<view style="background-color: #fca61d;" @click.stop="handleGoLogistics(item)">
							物流单
						</view>
						<!-- <view style="background-color: #fca61d;" @click.stop="handleLogistics(item)">
							物流单
						</view> -->
						<view class="" @click.stop="handleStorage(item)" v-if="item.order_goods_status !== 3 && item.status === 1">
							出库
						</view>
					</view>
				</view>
				<bc-loadmore :status="loadStatus" bgColor="#f8f8f8"></bc-loadmore>
			</scroll-view>
		</view>
		<u-datetime-picker closeOnClickOverlay @cancel="showTime1 = false" @confirm="handleConfirm1" :show="showTime1"
			v-model="value1" mode="date"></u-datetime-picker>
		<u-datetime-picker closeOnClickOverlay @cancel="showTime2 = false" @confirm="handleConfirm2" :show="showTime2"
			v-model="value2" mode="date" :minDate="minDate2"></u-datetime-picker>
		<view class="pop" v-show="storageShow">
			<view class="pop_content">
				<view class="title">
					订单编号：{{storageData.order_code}}
				</view>
				<view class="title">
					订单商品：
				</view>
				<view class="goods" v-if="storageData">
					<checkbox-group @change="checkboxChange">
						<view class="goods_item" v-for="(item, index) in storageData.goods_list" :key="item.goods_id">
							<view class="img">
								<bc-image :src="item.goods_image" width="120" height="120" radius="10"></bc-image>
							</view>
							<view class="info">
								<view class="name bc-line-2">
									{{item.goods_name}}
								</view>
								<view class="num">
									<text class="">商品规格：</text>
									{{item.goods_unit ? (item.goods_unit + (item.goods_unit_name && item.goods_unit_name.length > 2 ? item.goods_unit_name.slice(0,item.goods_unit_name.indexOf('/')) : '') + ' x ' + (item.goods_unit_scale + item.goods_spec)) : ''}}
								</view>
								<!-- <view class="num">
									<text class="bc-musts">出库数量：</text>
									<input style="flex: 1;" placeholder="件数换算个数" type="number" :value="item.goodsNum" @input="handleConversion($event, item, item.goods_unit_scale)" />件
								</view> -->
								<view class="num">
									<text class="bc-musts">出库数量：</text>
									<u-number-box buttonSize="25" inputWidth="100rpx" integer v-model="item.goods_count"></u-number-box><text style="margin-left: 10rpx;">{{item.specification_type === 1 ? '件' : (item.goods_spec ? `${item.goods_spec.split('/')[0]}` : '')}}</text>
								</view>
								<view class="num" @click="handleSelectTime(index)">
									<text class="">生产日期：</text>
									<input v-model="item.manufacture_date" disabled type="text" style="pointer-events: none;" placeholder="请选择生产日期"/>
								</view>
								<view class="num">
									<text class="">有&ensp;效&ensp;期：</text>
									<input v-model="item.warranty" type="number" placeholder="请填写有效期" />( 月 )
								</view>
							</view>
							<view class="checked">
								<checkbox :checked="item.isChecked" :name="item.goods_id" :value="item.goods_id">
								</checkbox>
							</view>
						</view>
					</checkbox-group>
				</view>
				<view class="cell">
					<view class="must">
						备&emsp;&emsp;注：
					</view>
					<input type="text" placeholder="请输入备注" v-model="note" />
				</view>
				<view class="title">
					相关照片：
				</view>
				<view class="img">
					<bc-upload-image :multiple="true" :maxCount="3" :imgList="fileList3" @success="uploadSuccess" @delete="uploadDelete"></bc-upload-image>
				</view>
				<view class="btn">
					<view class="" @click="handleClose">
						取消出库
					</view>
					<view :class="[isCommit ? 'active' : '']" @click="handleCommit">
						确定出库
					</view>
				</view>
			</view>
		</view>
		<bc-picker :defaultIndex="defaultIndex" keyName="warehouse_name" @cancel="showpicker = false" @commit="handleConfirm3" :show="showpicker"
			:columns="warehouseData" :closeOnClickOverlay="true" @close="showpicker = false"></bc-picker>
		<u-datetime-picker closeOnClickOverlay @cancel="showTime3 = false" @confirm="handleConfirm4" :show="showTime3"
			v-model="value3" mode="date"></u-datetime-picker>
	</view>
</template>

<script setup>
	import { timeSlotChange, getTime, getTimes } from '@/utils/tools.js'
	import {
		offlineOrderList
	} from '@/api/order.js'
	import {
		offlineOrderOutbound,
		warehouseList
	} from '@/api/warehouse.js'
	
	const statusBarHeight = ref(0)
	const isSearch = ref(false)
	const loadStatus = ref('loading')
	const tabIndex = ref(0)
	const tabList = ref([{
		name: '全部',
		id: 1
	},
	{
		name: '待支付',
		id: 2
	},
	{
		name: '待发货',
		id: 3
	}
])
	const timeIndex = ref(0)
	const showTime = ref(false)
	const showTime1 = ref(false)
	const showTime2 = ref(false)
	const value1 = ref(Date.now() - 86400000)
	const value2 = ref('')
	const minDate1 = ref(1587524800000)
	const minDate2 = ref(Date.now())
	const params = reactive({
	company_id: uni.getStorageSync('userInfo').user_company_id,
	desc: "123",
	order_by: "",
	page: 1,
	size: 20,
	status: 1, //1 全部 2 未支付 3 未发货
	start_date: "",
	end_date: "",
	keyword: "",
	supplier_id: "",
	role_template: 7
})
	const orderList = ref([])
	const total = ref('')
	const time1 = ref('')
	const time2 = ref('')
	const storageData = ref({})
	const storageShow = ref(false)
	const fileList3 = ref([])
	const goodsIdList = ref([])
	const expressShow = ref(false)
	const expressData = reactive({
	order_id: "",
	order_code: "",
	warehouse_entry_id: "",
	express_code: "",
	express_name: "",
	car_number: "",
	driver_phone: "",
	driver_name: "",
	express_type: 1,
	bear: 1,
	images_list: [],
	amount: 0,
	order_list: []
})
	const showpicker = ref(false)
	const warehouseData = ref([])
	const defaultIndex = ref([0])
	const ckName = ref('')
	const isCommit = ref(false)
	const note = ref('')
	const showTime3 = ref(false)
	const value3 = ref(Date.now())
	const selectIndex = ref('')
	
	onLoad(() =>{
		statusBarHeight.value = uni.getSystemInfoSync()['statusBarHeight'];
		getWarehouseList()
	})
	
	const handleGoLogistics = ((item) =>{
		uni.navigateTo({
			url: `/pages/warehouse/offline/logistics?id=${item.id}&wId=${params.warehouse_id}`
		})
	})
	
	const handleConfirm4 = ((e) =>{
		storageData.value.goods_list[selectIndex.value].manufacture_date = getTimes(e.value)
		showTime3.value = false
	})
	const handleSelectTime = ((index) =>{
		selectIndex.value = index
		showTime3.value = true
	})
	const updateRestock = (() =>{
		params.page = 1
		orderList.value = []
		getOrderList()
	})
	const handleClickInput = (() =>{
		showpicker.value = true
	})
	const handleConfirm3 = ((e,index) =>{
		defaultIndex.value = [index]
		params.warehouse_id = e.warehouse_id
		ckName.value = e.warehouse_name.slice(0, 5)
		showpicker.value = false
		params.page = 1
		orderList.value = []
		getOrderList()
	})
	const getWarehouseList = ((code) =>{
		warehouseList().then(res => {
			warehouseData.value = res.list
			
			ckName.value = warehouseData.value[0].warehouse_name.slice(0, 5)
			params.warehouse_id = warehouseData.value[0].warehouse_id
			getOrderList()
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
	const handleCommitExpress = (() =>{
		expressShow.value = false
		expressData.order_list = []
		purchaseOrderExpressCreate(expressData).then(res => {
			uni.$u.toast("填写物流单成功");
			params.page = 1
			orderList.value = []
			getOrderList()
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
	const handleLogistics = ((item) =>{
		expressShow.value = true
		expressData.order_id = item.id
		expressData.order_list = item.warehouse_entry
		expressData.order_code = ''
		expressData.warehouse_entry_id = ''
		expressData.express_code = ''
		expressData.express_name = ''
		expressData.car_number = ''
		expressData.driver_phone = ''
		expressData.driver_name = ''
		expressData.bear = 1
		expressData.images_list = []
		expressData.amount = 0
	})
	const handleCommit = (() =>{
		if(isCommit.value) return
		if(goodsIdList.value.length <= 0){
			uni.$u.toast('请选择出库商品');
			return
		}
		const arr1 = storageData.value.goods_list
			.filter(item => goodsIdList.value.includes(item.goods_id))
			.map(item => ({
				goods_id: item.goods_id,
				goods_count: item.goods_count,
				manufacture_date: item.manufacture_date,
				warranty: item.warranty
			}));
		// let obj = checkGoodsList(arr1)
		// if(!obj.valid){
		// 	uni.$u.toast(obj.error);
		// 	return
		// }
		isCommit.value = true
		uni.showLoading({
			title: '出库中'
		});
		const arr2 = fileList3.value.map(item => item.url)
		
		offlineOrderOutbound({
			order_id: storageData.value.id,
			goods_list: arr1,
			images_list: arr2,
			note: note.value
		}).then(res => {
			uni.$u.toast("出库成功");
			handleClose()
			params.page = 1
			orderList.value = []
			getOrderList()
		}).catch(err => {
			uni.$u.toast(err.msg);
		}).finally(() =>{
			isCommit.value = false
			uni.hideLoading();
		})
	})
	const checkGoodsList = ((goodsList) =>{
		for (let item of goodsList) {
		    if (!item.manufacture_date) {
		        return { valid: false, error: '生产日期不能为空' };
		    }
		    // 确保 warranty 是大于零的正整数且没有小数部分
		    const warranty = parseInt(item.warranty);
		    if (!item.warranty || isNaN(warranty) || warranty <= 0 || warranty.toString() !== item.warranty.toString()) {
		        return { valid: false, error: '有效期不能为空且需为正整数' };
		    }
		}
		return { valid: true };
	})
	const checkboxChange = ((item) =>{
		goodsIdList.value = item.detail.value
	})
	const handleClose = (() =>{
		note.value = ''
		storageShow.value = false
		storageData.value = {}
		fileList3.value = []
		goodsIdList.value = []
	})
	const handleStorage = ((item) =>{
		storageShow.value = true
		storageData.value = JSON.parse(JSON.stringify(item))
		storageData.value.goods_list.forEach(item =>{
			item.manufacture_date = ""
			item.warranty = ""
		})
	})
	const uploadSuccess = ((item) =>{
		fileList3.value.push({
			url: item
		})
	})
	const uploadDelete = ((item) =>{
		fileList3.value.splice(item.index, 1)
	})
	const handleRightClick = (() =>{
		showTime.value = !showTime.value
		if (showTime.value) {
			timeIndex.value = 0
			params.start_date = timeSlotChange('本月').slice(0, timeSlotChange('本月').indexOf(' '))
			params.end_date = timeSlotChange('本月').slice(timeSlotChange('本月').indexOf(' ') + 1, timeSlotChange('本月').length)
			params.page = 1
			orderList.value = []
			getOrderList()
		} else {
			params.start_date = ""
			params.end_date = ""
			params.page = 1
			orderList.value = []
			getOrderList()
		}
	})
	const handleTime = ((index) =>{
		if (index === timeIndex.value) return
		timeIndex.value = index
		if (timeIndex.value === 0) {
			params.start_date = timeSlotChange('本月').slice(0, timeSlotChange('本月').indexOf(' '))
			params.end_date = timeSlotChange('本月').slice(timeSlotChange('本月').indexOf(' ') + 1, timeSlotChange('本月').length)
			params.page = 1
			orderList.value = []
			getOrderList()
		} else if (timeIndex.value === 1) {
			params.start_date = timeSlotChange('上月').slice(0, timeSlotChange('上月').indexOf(' '))
			params.end_date = timeSlotChange('上月').slice(timeSlotChange('上月').indexOf(' ') + 1, timeSlotChange('上月').length)
			params.page = 1
			orderList.value = []
			getOrderList()
		} else if (timeIndex.value === 2) {
		
		}
	})
	const handleChangeTime = (() =>{
		showTime1.value = true
	})
	const handleConfirm1 = ((e) =>{
		showTime1.value = false
		minDate2.value = (e.value)
		time1.value = getTime(e.value)
		value1.value = e.value
		params.start_date = time1.value
		showTime2.value = true
	})
	const handleConfirm2 = ((e) =>{
		if (value1.value && e.value < (value1.value)) {
			uni.$u.toast('结束时间需大于等于开始时间');
			return
		}
		showTime2.value = false
		time2.value = getTime(e.value)
		value2.value = e.value
		params.end_date = time2.value
		params.page = 1
		orderList.value = []
		getOrderList()
	})
	const handleSearch = (() =>{
		params.page = 1
		orderList.value = []
		getOrderList()
	})
	const handleTabs = ((item, index) =>{
		if (index === tabIndex.value) return
		tabIndex.value = index
		params.page = 1
		params.status = item.id
		orderList.value = []
		getOrderList()
	})
	const handleDetail = ((id) =>{
		uni.navigateTo({
			url: "/pages/warehouse/offline/detail?id=" + id
		})
	})
	const getOrderList = (() =>{
		loadStatus.value = 'loading'
		if (params.end_date) {
			params.end_date = params.end_date.split(/[\t\r\f\n\s]*/g).join('');
		}
		if (params.start_date) {
			params.start_date = params.start_date.split(/[\t\r\f\n\s]*/g).join('');
		}
		offlineOrderList(params).then(res => {
			total.value = res.count
			if (params.page == 1) {
				orderList.value = res.list
			} else {
				orderList.value = [...orderList.value, ...res.list]
			}
			if (orderList.value.length === 0) {
				loadStatus.value = 'empty';
			} else if (res.list.length < params.size) {
				loadStatus.value = 'nomore';
			} else if (res.count === orderList.value.length) {
				loadStatus.value = 'nomore';
			} else {
				loadStatus.value = 'loadmore';
			}
		}).catch(err => {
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
			getOrderList()
		}, 100);
	})
</script>

<style>
	page {
		background-color: #f8f8f8;
	}
</style>
<style lang="scss" scoped>
	.box {
		.top {
			padding: 10rpx 20rpx;
			font-size: 28rpx;
			background-color: #fff;
			border-bottom: 1rpx solid #f8f8f8;

			.time {
				.time_btn {
					padding: 0rpx 5rpx;
					display: flex;
					align-items: center;
					justify-content: space-between;
					width: 100%;
					height: 50rpx;
					background-color: #efefef;
					font-size: 26rpx;

					view {
						width: 33%;
						height: 40rpx;
						text-align: center;
						line-height: 40rpx;
					}

					view:nth-child(2) {
						border-left: 1rpx solid #dddddd;
						border-right: 1rpx solid #dddddd;
					}

					.active_time {
						background-color: #fff;
						border-radius: 4rpx;
					}
				}

				.time_other {
					height: 50rpx;
					padding: 10rpx 0rpx;
					width: 100%;
					text-align: center;
					color: #666;

					text {
						padding: 0rpx 10rpx;
						color: $theme-color;
					}
				}
			}

			.tabs {
				margin: 10rpx 0rpx;
				display: flex;
				align-items: center;
				justify-content: space-around;
				height: 60rpx;

				.tabs_item {
					height: 60rpx;
					line-height: 60rpx;
					text-align: center;
				}

				.active_tabs {
					color: $theme-color;
					border-bottom: 2rpx solid $theme-color;
				}
			}

			.search {
				display: flex;
				align-items: center;
				height: 70rpx;
				.search_btn{
					padding: 5rpx 0rpx 5rpx 5rpx;
					color: $theme-color;
				}
			}
		}

		.content {
			padding: 0rpx 20rpx;

			.item {
				margin-top: 15rpx;
				padding: 20rpx 25rpx;
				background-color: #FFFFFF;

				.num {
					font-size: 27rpx;
					display: flex;
					justify-content: space-between;

					.list_type {
						color: $theme-color;
						font-size: 26rpx;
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

				.btn {
					margin-top: 20rpx;
					display: flex;
					align-items: center;
					justify-content: flex-end;
					width: 100%;

					view {
						margin-left: 20rpx;
						padding: 5rpx 30rpx;
						font-size: 28rpx;
						color: #484848;
						border-radius: 5rpx;
						background-color: #2e97de;
						color: #fff;
					}
				}
			}
		}

		.pop {
			position: fixed;
			left: 0;
			top: 0;
			width: 100vw;
			height: 100vh;
			background-color: rgba(0, 0, 0, .4);
			z-index: 999;

			.pop_content {
				padding: 20rpx;
				position: absolute;
				left: 0;
				bottom: 0;
				width: 100%;
				background-color: #fff;
				font-size: 27rpx;

				.title {
					margin-bottom: 10rpx;
				}

				.goods {
					// padding: 0rpx 10rpx;
					max-height: 50vh;
					overflow-y: scroll;

					.goods_item {
						padding: 10rpx 0rpx;
						margin-bottom: 10rpx;
						display: flex;
						justify-content: space-between;
						border-bottom: 1rpx solid #dddddd;

						.img {
							image {
								width: 120rpx;
								height: 120rpx;
								vertical-align: bottom;
							}
						}

						.info {
							margin: 0rpx 10rpx;
							flex: 1;

							.num{
								margin-top: 10rpx;
								display: flex;
								align-items: center;
								text{
									font-size: 28rpx;
								}
								input{
									padding: 5rpx 10rpx;
									border-bottom: 1rpx solid #ebecee;
									font-size: 28rpx;
									flex: 1;
								}
							}
						}
					}
				}
				
				.cell{
					display: flex;
					align-items: center;
					width: 100%;
					.must{
						margin-bottom: 10rpx;
					}
					input{
						flex: 1;
						margin-right: 10rpx;
						padding: 10rpx 20rpx;
						font-size: 28rpx;
						background-color: #fff;
						border-bottom: 1rpx solid #f8f8f8;
					}
				}

				.img {
					padding: 0rpx 10rpx;
				}

				.btn {
					margin-top: 10rpx;
					display: flex;
					align-items: center;
					justify-content: space-between;
					width: 100%;

					view {
						width: 48%;
						height: 80rpx;
						line-height: 80rpx;
						text-align: center;
						background-color: $theme-color;
						color: #fff;
					}

					view:nth-child(1) {
						background-color: #fff;
						border: 1rpx solid #dddddd;
						color: #666;
					}
					
					.active{
  						background-color: #ccc;
  						color: #fff;
  					}
				}
			
			}
		}
	}
</style>