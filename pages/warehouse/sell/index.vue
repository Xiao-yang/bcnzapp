<template>
	<view class="box">
		<bc-title title="按销售单出库" :text="ckName ? ('(' + ckName + ')') : ''" :showBack="true" :rightBtn="showTime ? '取消筛选' : '时间筛选'"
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
				<view class="search_item">
					<up-search placeholder="请输入订单号/客户名称" v-model="params.keyword" @custom="handleSearch" @search="handleSearch"
						:showAction="true" actionText="搜索" shape="square"></up-search>
					<view class="search_btn" @click="handleClickInput">
						仓库
					</view>
				</view>
				<view class="search_item" style="margin-top: 10rpx;">
					<up-search placeholder="请输入商品名称" v-model="params.goods_keyword" @custom="handleSearch" @search="handleSearch"
						:showAction="true" actionText="搜索" shape="square"></up-search>
					<view class="search_btn" style="opacity: 0;">
						仓库
					</view>
				</view>
			</view>
		</view>
		<view class="content">
			<scroll-view scroll-y="true"
				:style="{ 'height': `calc(100vh - ${statusBarHeight + 44}px - 250rpx - ${!showTime ? '5rpx' : timeIndex === 2 ? '100rpx' : '50rpx'})`}"
				@scrolltolower="handleLoad">
				<view class="item" v-for="item in orderList" :key="item.order_id" @click="handleDetail(item.order_id)">
					<view class="num">
						<text>订单编号：{{item.order_no}}</text>
						<text class="list_type">{{item.order_goods_outbound_status}}</text>
					</view>
					<view class="name">
						支付状态：{{item.pay_status_info}}
					</view>
					<view class="name">
						买家名称：{{item.buyer_name}}
					</view>
					<view class="name">
						买家地址：{{item.buyer_province + item.buyer_city + item.buyer_district}}
					</view>
					<view class="time">
						下单时间：{{item.c_time}}
					</view>
					<view class="time">
						买家备注：{{item.buyer_note}}
					</view>
					<view class="btn">
						<view style="background-color: #fca61d;" @click.stop="handleGoLogistics(item)">
							物流单
						</view>
						<!-- <view style="background-color: #5ac725;" @click.stop="handlePrint(item)">
							打印
						</view> -->
						<view class="" @click.stop="handleStorage(item)" v-if="item.order_status !== 4 && item.order_status !== 6">
							出库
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
		<view class="pop" v-show="storageShow">
			<view class="pop_content">
				<view class="title">
					订单编号：{{storageData.order_no ? storageData.order_no : ''}}
				</view>
				<view class="title">
					订单商品：
				</view>
				<view class="goods" v-if="storageData.mall_order_goods_outbound_list">
					<checkbox-group @change="checkboxChange">
						<view class="goods_item" v-for="(item, index) in storageData.mall_order_goods_outbound_list" :key="item.goods_id">
							<view class="img">
								<bc-image :src="item.goods_image" width="120" height="120" radius="10"></bc-image>
							</view>
							<view class="info">
								<view class="name bc-line-2">
									{{item.goods_name}}
								</view>
								<view class="name bc-line-2">
									已出库数：{{item.outbound_count}} 件
								</view>
								<view class="name bc-line-2">
									未出库数：{{item.unshipped_count}} 件
								</view>
								<view class="num">
									<up-number-box :max="item.count" inputWidth="120rpx" integer v-model="item.initialCount"></up-number-box>
								</view>
								<view class="ctime" v-if="item.list && item.list.length > 0">
								    <view class="ctime_title">
								    	生产批次：
								    </view>
									<view class="ctime_content">
										<view :class="['ctime_item', it.goods_count <= 0 ? 'ctime_no_active' : '', it.isChecked ? 'ctime_active' : '']" v-for="(it, i) in item.list" :key="i" @click="handleSelectTime(item.goods_id, i, it.goods_count <= 0)">
											<view class="ctime_time">
												{{it.manufacture_date}} 至 {{it.expiration_date}}
											</view>
											<view class="ctime_num" v-if="it.goods_count <= 0">
												<text>库存数量：</text>
												<text>{{it.goods_count}}</text>
											</view>
											<view class="ctime_num" v-else @click.stop>
												<text>出库数量：</text>
												<up-number-box :disabled="it.goods_count <= 0" integer inputWidth="100rpx" v-model="it.goods_count"></up-number-box>
											</view>
											<view :class="['ctime_tip', it.isChecked ? 'ctime_tip_active' : '']" v-if="it.goods_count > 0">
												✔
											</view>
										</view>
									</view>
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
	</view>
</template>

<script setup>
	import { timeSlotChange, getTime } from '@/utils/tools.js'
    import {
		merchantMallOrderList,
		mallOrderOutbound,
		mallOrderExpressCreate,
		warehouseList,
		merchantGoodsWarehouseInfoAggregationByDateView
	} from '@/api/warehouse.js'
	
	const statusBarHeight = ref('')
	const isSearch = ref(false)
	const loadStatus = ref('loading')
	const tabIndex = ref(0)
	const tabList = ref([
					{name: '全部', id: 0},
					{name: '未发货', id: 9},
					{name: '待收货', id: 3},
					{name: '已完成', id: 5}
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
					desc: "yes",
					order_by: "id",
					page: 1,
					size: 20,
					keyword: "",
					area_keyword: "",
					customer_area_keyword: "",
					goods_keyword: "",
					order_type: 1,
					role_id: "",
					customer_id: "",
					employee_id: "",
					status: 0,
					start_date: "",
					end_date: "",
					export: 0,
					warehouse_id: "",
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
	const expressData = ref({
					order_id: "",
					order_code: "",
					warehouse_entry_id: "",
					express_code: "",
					express_name: "",
					car_number: "",
					driver_phone: "",
					driver_name: "",
					express_type: 2,
					bear: 1,
					images_list: [],
					amount: 0,
					order_list: []
				})
	const showpicker = ref(false)
	const warehouseData = ref([])
	const defaultIndex = ref([0])
	const ckName = ref()
	const isCommit = ref(false)
	const note = ref('')
	
	onLoad(() =>{
		statusBarHeight.value = uni.getSystemInfoSync()['statusBarHeight']
		getWarehouseList()
	})
	
	const handleGoLogistics = ((item) =>{
		uni.navigateTo({
			url: `/pages/warehouse/sell/logistics?id=${item.order_id}&wId=${params.warehouse_id}`
		})
	})
	
	const handleSelectTime = ((id, i, isTrue) =>{
		if(isTrue) {
			uni.$u.toast('该批次库存为0，无法选择');
			return
		}
		let Index = storageData.value.mall_order_goods_outbound_list.findIndex(item => item.goods_id == id)
		storageData.value.mall_order_goods_outbound_list[Index].list[i].isChecked = !storageData.value.mall_order_goods_outbound_list[Index].list[i].isChecked
	})
	
	
	// const handlePrint = ((item) =>{
	// 	uni.navigateTo({
	// 		url: `/pages/warehouse/component/cloudPrint?order_id=${item.order_id}&order_no=` + item.order_no
	// 	})
	// })
	
	const updateSell = (() =>{
		params.page = 1
		orderList.value = []
		getOrderList()
	})
	
	const handleClickInput = (() =>{
		showpicker.value = true
	})
	
	const handleConfirm3 = ((e,index) =>{
		console.log(e,index);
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
		expressData.value.order_list = []
		mallOrderExpressCreate(expressData.value).then(res => {
			uni.$u.toast("填写物流单成功");
			params.page = 1
			orderList.value = []
			getOrderList()
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
	
	const handleLogistics = ((item) =>{
		expressShow.value= true
		expressData.value.order_id = item.order_id
		expressData.value.order_list = item.warehouse_entry
		expressData.value.order_code = ''
		expressData.value.warehouse_entry_id = ''
		expressData.value.express_code = ''
		expressData.value.express_name = ''
		expressData.value.car_number = ''
		expressData.value.driver_phone = ''
		expressData.value.driver_name = ''
		expressData.value.bear = 1
		expressData.value.images_list = []
		expressData.value.amount = 0
	})
	
	const handleCommit = (() =>{
		if(isCommit.value) return
		if(goodsIdList.value.length <= 0){
			uni.$u.toast('请选择出库商品');
			return
		}
		
		const arr1 = storageData.value.mall_order_goods_outbound_list
			.filter(item => goodsIdList.value.includes(item.goods_id))
			.map(item => ({
				mall_goods_id: item.mall_goods_id,
				goods_count: item.initialCount,
				warehouse_id: item.warehouse ? item.warehouse : '',
				warehouse_info: item.list && item.list.length > 0 ? item.list.filter(it => it.isChecked).map(it => ({
					manufacture_date: it.manufacture_date,
					goods_info_count: it.goods_count,
				})) : []
			}));
		let obj = validateGoodsData(arr1)
		if(!obj.valid){
			uni.$u.toast(obj.error);
			return
		}
		const arr2 = fileList3.value.map(item => item.url)
		isCommit.value= true
		uni.showLoading({
			title: '出库中'
		});
		mallOrderOutbound({
			order_id: storageData.value.order_id,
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
	
	const validateGoodsData = ((goodsList) =>{
		for (let item of goodsList) {
		    let totalGoodsInfoCount = item.warehouse_info.reduce((sum, warehouse) => sum + warehouse.goods_info_count, 0);
		    if (totalGoodsInfoCount > item.goods_count) {
		        return { valid: false, error: `生产批次出库数量超出，请修改` };
		    }
		}
		return { valid: true };
	})
	
	const checkboxChange = ((item) =>{
		let goodsId = findSingleDifference(item.detail.value,goodsIdList.value)
		const targetProduct = storageData.value.mall_order_goods_outbound_list.find(item => item.goods_id == goodsId);
		if(item.detail.value.length > goodsIdList.value.length){ // 选中
			targetProduct.isChecked = true
			if(targetProduct.list && targetProduct.list.length > 0){
				if(targetProduct.list[0].count > 0){
					targetProduct.list[0].isChecked = true
				}
			}
		}else{
			targetProduct.isChecked = false
			if(targetProduct.list && targetProduct.list.length > 0){
				targetProduct.list.forEach(item => item.isChecked = false)
			}
		}
		goodsIdList.value= item.detail.value
	})
	
	const findSingleDifference = ((arr1, arr2) =>{
		const longer = arr1.length > arr2.length ? arr1 : arr2;
		const shorter = arr1.length > arr2.length ? arr2 : arr1;
		const shorterSet = new Set(shorter);
		return longer.find(item => !shorterSet.has(item));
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
		let obj = JSON.parse(JSON.stringify(item))
		let newArr = obj.mall_order_goods_outbound_list.filter(item => item.warehouse == params.warehouse_id)
		obj.mall_order_goods_outbound_list = newArr
		merchantGoodsWarehouseInfoAggregationByDateView({
			warehouse_id: params.warehouse_id,
			goods_id_list: obj.mall_order_goods_outbound_list.map(item => item.goods_id)
		}).then(res => {
			if(res.length > 0){
				obj.mall_order_goods_outbound_list.forEach((item, index) =>{
					item.list = res.find(it => item.goods_id == it.goods_info.id).list
				})
				storageData.value = obj
			}else{
				storageData.value = obj
			}
			storageData.value.mall_order_goods_outbound_list.forEach(item =>{
				item.isChecked = false
				item.initialCount = 1
				if(item.list && item.list.length > 0){
					item.list.forEach(it =>{
						it.isChecked = false
					})
				}
			})
		}).catch(err => {
			uni.$u.toast(err.msg);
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
		showTime.value= !showTime.value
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
			url: `/pages/warehouse/sell/detail?id=${id}&warehouse=` + params.warehouse_id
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
		merchantMallOrderList(params).then(res => {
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
				height: 150rpx;
				.search_item{
					display: flex;
					align-items: center;
				}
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
					font-size: 28rpx;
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
				font-size: 28rpx;

				.title {
					margin-bottom: 10rpx;
				}

				.goods {
					padding: 0rpx 10rpx;
					max-height: 50vh;
					overflow-y: scroll;

					.goods_item {
						padding: 10rpx 0rpx;
						margin-bottom: 10rpx;
						display: flex;
						// align-items: center;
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
							margin: 0rpx 15rpx;
							flex: 1;

							.name {
								margin-bottom: 10rpx;
							}
							.ctime{
								.ctime_content{
									.ctime_item{
										position: relative;
										margin-top: 5rpx;
										padding: 0rpx 10rpx;
										border: 1rpx solid #666;
										border-radius: 5rpx;
										.ctime_time{
											margin-top: 5rpx;
										}
										.ctime_num{
											display: flex;
											align-items: center;
											input{
												flex: 1;
											}
										}
										.ctime_tip{
											position: absolute;
											right: -45rpx;
											top: 40%;
											transform: translate(0, -50%);
											color: #ccc;
											font-weight: bold;
											font-size: 34rpx;
										}
										.ctime_tip_active{
											color: #00a0ac;
										}
									}
									.ctime_no_active{
										color: #ccc;
										border: 1rpx solid #ccc;
									}
									.ctime_active{
										color: #fff;
										border: 1rpx solid #00a0ac;
										background-color: rgba(111, 203, 40, .5);
									}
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
						background-color: #00a0ac;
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