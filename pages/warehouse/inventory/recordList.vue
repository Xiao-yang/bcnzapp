<template>
	<view class="box">
		<bc-title :title="title" :text="ckName ? ('(' + ckName + ')') : ''" :showBack="true" :rightBtn="showTime ? '取消筛选' : '时间筛选'"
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
					:key="index" @click="handleTabs(item, index)">
					{{item.name}}
				</view>
			</view>
			<view class="search">
				<u-search placeholder="请输入订单号" v-model="params.key_word" @custom="handleSearch" @search="handleSearch"
					:showAction="true" actionText="搜索" shape="square"></u-search>
				<view class="search_btn" @click="handleClickInput">
					仓库
				</view>
			</view>
		</view>
		<view class="content">
			<scroll-view scroll-y="true"
				:style="{ 'height': `calc(100vh - ${statusBarHeight + 44}px - 170rpx - ${!showTime ? '5rpx' : timeIndex === 2 ? '100rpx' : '50rpx'})`}"
				@scrolltolower="handleLoad">
				<view class="item" v-for="item in orderList" :key="item.order_id">
					<view class="num">
						<text v-if="item.order_no">{{ item.order_no }}</text>
						<text v-else-if="item.order_code">进货/销售订单：{{ item.order_code }}</text>
						<text v-else-if="item.refund_no">退货单：{{ item.refund_no }}</text>
						<text v-else-if="item.allocation_code">调拨单：{{ item.allocation_code }}</text>
						<text v-else>订单编号： - </text>
					</view>
					<view class="name">
						单据编号：{{item.code}}
					</view>
					<view class="name">
						类&emsp;&emsp;型：{{item.document_type_info}}
					</view>
					<view class="name">
						仓&emsp;&emsp;库：{{item.warehouse_name}}
					</view>
					<view class="time">
						操&ensp;作&ensp;人：{{item.operator_info.name}}
					</view>
					<view class="time">
						记录时间：{{item.c_time}}
					</view>
					<view class="time">
						备&emsp;&emsp;注：{{item.note}}
					</view>
					<view class="img">
						单据图片：<view v-if="item.images_list.length > 0">
							<bc-image :src="it" width="80" height="80" radius="10" v-for="(it, i) in item.images_list" :key="i" @click="handlePreImg(item.images_list)"></bc-image>
						</view>
					</view>
					<view class="goods">
						商&emsp;&emsp;品：<view style="flex: 1;" v-if="item.goods_list.length > 0">
						    <view class="goods_item" v-for="it in item.goods_list" :key="it.goods">
						        <view class="goods_item_img">
									<bc-image :src="it.goods_snap.goods_image" width="80" height="80" radius="10"></bc-image>
						        </view>
								<view class="goods_item_info">
									{{it.goods_snap.goods_name}} -
									(<text style="color: #4060c7;" v-if="item.order_no">
									    {{ it.goods_count }} {{ goodsSpec(it.goods_snap.goods_spec,1) }}({{ Number(it.goods_count) * Number(it.goods_snap.goods_unit_scale) }} {{ goodsSpec(it.goods_snap.goods_spec) }})
									</text>
									<text style="color: #4060c7;" v-else>{{ it.goods_count }} {{ goodsSpec(it.goods_snap.goods_spec) }}</text>)
								</view>
						    </view>
						</view>
					</view>
				</view>
				<bc-loadmore :status="loadStatus" bgColor="#f8f8f8"></bc-loadmore>
			</scroll-view>
		</view>
		<up-datetime-picker closeOnClickOverlay @cancel="showTime1 = false" @confirm="handleConfirm1" :show="showTime1"
			v-model="value1" mode="date"></up-datetime-picker>
		<up-datetime-picker closeOnClickOverlay @cancel="showTime2 = false" @confirm="handleConfirm2" :show="showTime2"
			v-model="value2" mode="date" :minDate="minDate2"></up-datetime-picker>
		
		<bc-picker :defaultIndex="defaultIndex" keyName="warehouse_name" @cancel="showpicker = false" @commit="handleConfirm3" :show="showpicker"
			:columns="warehouseData" :closeOnClickOverlay="true" @close="showpicker = false"></bc-picker>
	</view>
</template>

<script setup>
	import { timeSlotChange, getTime, goodsSpec } from '@/utils/tools.js'
    import {
		warehouseList,
		merchantWarehouseEntryList
	} from '@/api/warehouse.js'
	
	const statusBarHeight = ref(0)
	const loadStatus = ref('loading')
	const tabIndex = ref(0)
	const tabList = ref([
    	{
    		name: '入库',
    		id: 1
    	},
    	{
    		name: '出库',
    		id: 2
    	},
    	{
    		name: '退货入库',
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
    	company_id: '',
    	desc: "123",
    	order_by: "id",
    	page: 1,
    	size: 20,
    	status: 1, //1 全部 2 未支付 3 未发货
    	start_date: "",
    	end_date: "",
    	key_word: "",
    	document_type: "", // 0全部 1入库 2出库 3退货入库
    	warehouse_id: ""
    })
	const orderList = ref([])
	const total = ref('')
	const time1 = ref('')
	const time2 = ref('')
	const showpicker = ref(false)
	const warehouseData = ref([])
	const defaultIndex = ref([0])
	const ckName = ref('')
	const title = ref('商品入库记录')
	
	onLoad((options) =>{
		statusBarHeight.value = uni.getSystemInfoSync()['statusBarHeight'];
		if(options.type){
			options.type == '1' ? (title.value = '商品入库记录') : options.type == '2' ? (title.value = '商品出库记录') : (title.value = '商品退货入库记录')
		    params.document_type = options.type
			tabIndex.value = Number(options.type) - 1
		}
		getWarehouseList()
	})
	
	const handlePreImg = ((img) =>{
		uni.previewImage({
		    urls: img
		})
	})
	
	const handleClickInput = (() =>{
		showpicker.value = true
	})
	
	const handleConfirm3 = ((e, index) =>{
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
		params.document_type = item.id
		orderList.value = []
		getOrderList()
	})
	
	const getOrderList = (() =>{
		loadStatus.value = 'loading'
		if (params.end_date) {
			params.end_date = params.end_date.split(/[\t\r\f\n\s]*/g).join('');
		}
		if (params.start_date) {
			params.start_date = params.start_date.split(/[\t\r\f\n\s]*/g).join('');
		}
		merchantWarehouseEntryList(params).then(res => {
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
			font-size: 26rpx;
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
					font-size: 24rpx;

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
						color: #00a0ac;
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
					color: #00a0ac;
					border-bottom: 2rpx solid #00a0ac;
				}
			}

			.search {
				display: flex;
				align-items: center;
				height: 70rpx;
				.search_btn{
					padding: 5rpx 0rpx 5rpx 5rpx;
					color: #00a0ac;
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
						font-size: 24rpx;
					}
				}

				.name,
				.count,
				.money,
				.img,
				.goods,
				.time {
					font-size: 26rpx;
					color: #515256;
					margin-top: 10rpx;
				}
				.img{
					display: flex;
					view{
						display: flex;
						align-items: center;
						image{
							margin-right: 10rpx;
							width: 120rpx;
							height: 120rpx;
						}
					}
				}
				.goods{
					display: flex;
					.goods_item{
						display: flex;
						flex: 1;
						.goods_item_img{
							margin-right: 10rpx;
							image{
								width: 100rpx;
								height: 100rpx;
							}
						}
					}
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
						font-size: 26rpx;
						color: #484848;
						border-radius: 5rpx;
						background-color: #2e97de;
						color: #fff;
					}
				}
			}
		}
	}
</style>