<template>
	<view class="box">
		<bc-title title="销售退货列表" :text="ckName ? ('(' + ckName + ')') : ''" :showBack="true" rightBtn="入库记录"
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
				<u-search placeholder="请输入订单号" v-model="params.keyword" @custom="handleSearch" @search="handleSearch"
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
				<view class="item" v-for="item in orderList" :key="item.order_id" @click="handleDetail(item.refund_id)">
					<view class="num">
						<text>订单编号：{{item.refund_order}}</text>
						<text class="list_type">{{item.entry_status_info}}</text>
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
						<view class="" @click.stop="handleStorage(item)">
							入库
						</view>
					</view>
				</view>
				<bc-loadmore :status="loadStatus" bgColor="#f8f8f8"></bc-loadmore>
			</scroll-view>
		</view>

		<view class="pop" v-show="storageShow">
			<view class="pop_content">
				<view class="title">
					订单编号：{{storageData.refund_order}}
				</view>
				<view class="title">
					订单商品：
				</view>
				<view class="goods" v-if="storageData.goods_list">
					<checkbox-group @change="checkboxChange">
						<view class="goods_item"
							v-for="(item, index) in storageData.goods_list.filter(it => it.warehouse && it.warehouse == params.warehouse_id)"
							:key="item.goods.goods_id">
							<view class="cell_item_top">
								<view class="img">
									<bc-image :src="item.goods.goods_image" width="120" height="120" radius="10"></bc-image>
								</view>
								<view class="info">
									<view class="name bc-line-2">
										{{item.goods.goods_name}}
									</view>
									<view class="info_item" v-if="item.goods.goods_unit">
										商品单位：{{item.goods.goods_unit ? (item.goods.goods_unit + (item.goods.goods_unit_name && item.goods.goods_unit_name.length > 2 ? item.goods.goods_unit_name.slice(0,item.goods.goods_unit_name.indexOf('/')) : '') + ' x ' + (item.goods.goods_unit_scale + item.goods.goods_spec)) : ''}}
									</view>
									<view class="num">
										<text class="bc-musts">入库数量：</text>
										<input style="flex: 1;" placeholder="件数换算个数" type="number"
											:value="item.goodsNum"
											@input="handleConversion($event, item, item.goods.goods_unit_scale, 'goods_count')" />件
									</view>
									<view class="num">
										<text class="bc-musts bc-opacity">数量换算：</text>
										<u-number-box style="flex: 1;" buttonSize="25" inputWidth="100rpx" integer
											v-model="item.goods_count"></u-number-box><text
											style="margin-left: 10rpx;">{{item.goods.goods_spec ? `${item.goods.goods_spec.split('/')[0]}` : ''}}</text>
									</view>
									<view class="time">
										生产批次：
										<view class="" @click="handleAddTime(index)">
											添加生产批次
										</view>
									</view>
								</view>
								<view class="checked">
									<checkbox :disabled="item.entry_status === 2" :name="item.goods.goods_id"
										:value="item.goods.goods_id">
									</checkbox>
								</view>
							</view>
							<view class="cell_item_bottom" v-if="item.warehouse_info.length > 0">
								<view class="time_item" v-for="(it, i) in item.warehouse_info" :key="i">
									<view class="time_input" @click="handleSelectTime(index, i)">
										<text class="bc-must-new">生产日期：</text>
										<input placeholder="请选择生产日期" style="pointer-events: none;" disabled type="text"
											v-model="it.manufacture_date" />
									</view>
									<view class="time_input">
										<text class="bc-must-new">质保期限(月)：</text>
										<input placeholder="请填写质保期限" type="number" v-model="it.warranty" />
									</view>
									<view class="time_input">
										<text class="bc-must-new">商品数量(件)：</text>
										<input style="flex: 1;" placeholder="件数换算个数" type="number" :value="it.goodsNum"
											@input="handleConversion($event, it, item.goods.goods_unit_scale, 'count')" />
									</view>
									<view class="time_input">
										<text class="bc-opacity">商品数量</text>({{item.goods.goods_spec.split('/')[0]}})：
										<input placeholder="请填写商品数量" type="number" v-model="it.count" />
										<text
											v-if="it.unshipped_count">(剩余{{it.unshipped_count}}{{item.goods.goods_spec.split('/')[0]}})</text>
									</view>
									<view class="del" @click="handleDelTime(index, i)">
										<image src="/static/images/fail.png" mode=""></image>
									</view>
								</view>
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
						取消入库
					</view>
					<view :class="[isCommit ? 'active' : '']" @click="handleCommit">
						确定入库
					</view>
				</view>
			</view>
		</view>
		<bc-picker :defaultIndex="defaultIndex" keyName="warehouse_name" @cancel="showpicker = false"
			@commit="handleConfirm3" :show="showpicker" :columns="warehouseData" :closeOnClickOverlay="true"
			@close="showpicker = false"></bc-picker>
		<u-datetime-picker closeOnClickOverlay @cancel="showTime3 = false" @confirm="handleConfirm4" :show="showTime3"
			v-model="value3" mode="date"></u-datetime-picker>
	</view>
</template>

<script setup>
	import { timeSlotChange, getTime, getTimes, handleUnitConversion } from '@/utils/tools.js'
	import {
		mallOrderInboundRefundList,
		mallOrderInboundRefundEntry,
		warehouseList,
		merchantGoodsWarehouseInfoAggregationByDateView
	} from '@/api/warehouse.js'

	const statusBarHeight = ref(0)
	const isSearch = ref(false)
	const loadStatus = ref('loading')
	const tabIndex = ref(0)
	const tabList = ref([{
			name: '全部',
			id: ""
		},
		{
			name: '未入库',
			id: "0"
		},
		{
			name: '部分入库',
			id: "1"
		},
		{
			name: '已入库',
			id: "2"
		},
		{
			name: '不需要入库',
			id: "3"
		},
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
		warehouse_id: "",
		entry_status: "" //0未入库 1部分入库 2已入库 3不需要入库
	})
	const orderList = ref([])
	const total = ref('')
	const time1 = ref('')
	const time2 = ref('')
	const storageData = ref({})
	const storageShow = ref(false)
	const fileList3 = ref([])
	const goodsIdList = ref([])
	const showpicker = ref(false)
	const warehouseData = ref([])
	const defaultIndex = ref([0])
	const ckName = ref('')
	const isCommit = ref(false)
	const note = ref('')
	const showTime3 = ref(false)
	const value3 = ref(Date.now())
	const selectIndex = ref('')
	const selectIndex1 = ref('')

    onLoad(() =>{
	    statusBarHeight.value = uni.getSystemInfoSync()['statusBarHeight'];
	    getWarehouseList()
    })
   
    const handleRightClick = (() =>{
		uni.navigateTo({
			url: "/pages/warehouse/inventory/recordList?type=3"
		})
	})
	
	const handleConversion = ((e, item, scale, type) =>{
		item.goodsNum = Math.abs(e.detail.value)
		item[type] = Math.round(Math.abs(e.detail.value) * scale);
	})
	
	const handleConfirm4 = ((e) =>{
		storageData.value.goods_list[selectIndex.value].warehouse_info[selectIndex1.value].manufacture_date = getTimes(e.value)
		showTime3.value = false
	})
	
	const handleSelectTime = ((index, i) =>{
		selectIndex.value = index
		selectIndex1.value = i
		showTime3.value = true
	})
	
	const handleAddTime = ((index) =>{
		storageData.value.goods_list[index].warehouse_info.unshift({
			manufacture_date: '',
			warranty: '',
			count: ''
		})
	})
	
	const handleDelTime = ((index, i) =>{
		storageData.value.goods_list[index].warehouse_info.splice(i, 1)
	})
	
	const updateSell = (() =>{
		params.page = 1
		orderList.value = []
		getOrderList()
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
	
	const handleCommit = (() =>{
		if (isCommit.value) return
		if (goodsIdList.value.length <= 0) {
			uni.$u.toast('请选择入库商品');
			return
		}
		
		const arr1 = storageData.value.goods_list
			.filter(item => goodsIdList.value.includes(item.goods.goods_id))
			.map(item => ({
				goods_id: item.goods.goods_id,
				goods_count: item.goods_count,
				warehouse_info: item.warehouse_info.length > 0 ? item.warehouse_info.map(it => ({
					manufacture_date: it.manufacture_date,
					warranty: it.warranty,
					goods_info_count: it.count
				})) : []
			}));
		let isTrue = validateGoodsData(arr1)
		if (!isTrue.valid) {
			uni.$u.toast(isTrue.error);
			return
		}
		
		isCommit.value = true
		uni.showLoading({
			title: '入库中'
		});
		const arr2 = fileList3.value.map(item => item.url)
		mallOrderInboundRefundEntry({
			refund_id: storageData.value.refund_id,
			goods_list: arr1,
			images_list: arr2,
			note: note.value
		}).then(res => {
			uni.$u.toast("入库成功");
			handleClose()
			params.page = 1
			orderList.value = []
			getOrderList()
		}).catch(err => {
			uni.$u.toast(err.msg);
		}).finally(() => {
			isCommit.value = false
			uni.hideLoading();
		})
	})
	
	const validateGoodsData = ((goodsList) =>{
		for (let item of goodsList) {
			let totalGoodsInfoCount = 0;
			for (let warehouse of item.warehouse_info) {
				if (!warehouse.manufacture_date) {
					return {
						valid: false,
						error: `生产日期不能为空`
					};
				}
				const warranty = parseInt(warehouse.warranty);
				if (!warehouse.warranty || isNaN(warranty) || warranty <= 0 || warranty.toString() !== warehouse
					.warranty.toString()) {
					return {
						valid: false,
						error: '质保期限不能为空且需为正整数'
					};
				}
				const goods_count = parseInt(warehouse.goods_info_count);
				if (!warehouse.goods_info_count || isNaN(goods_count) || goods_count <= 0 || goods_count
				.toString() !== warehouse.goods_info_count.toString()) {
					return {
						valid: false,
						error: '商品数量不能为空且需为正整数'
					};
				}
				totalGoodsInfoCount += Number(warehouse.goods_info_count);
			}
			if (totalGoodsInfoCount > item.goods_count) {
				return {
					valid: false,
					error: `生产批次累积商品数量不能大于${item.goods_count}`
				};
			}
		}
		return {
			valid: true
		};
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
		let obj = JSON.parse(JSON.stringify(item))
		merchantGoodsWarehouseInfoAggregationByDateView({
			warehouse_id: params.warehouse_id,
			goods_id_list: obj.goods_list.map(item => item.goods.goods_id)
		}).then(res => {
			if (res.length > 0) {
				obj.goods_list.forEach((item, index) => item.warehouse_info = res.find(it => item.goods_id == it.goods_info.id).list)
				storageData.value = obj
			} else {
				storageData.value = obj
				storageData.value.goods_list.forEach(item => item.warehouse_info = [])
			}
			if (storageData.value.goods_list <= 0) return
			storageData.value.goods_list.forEach(item => {
				item.goodsNum = handleUnitConversion(item.goods_count, Number(item.goods.goods_unit_scale))
				if (item.warehouse_info.length > 0) {
					item.warehouse_info.forEach(it => {
						it.goodsNum = handleUnitConversion(it.count, Number(item.goods.goods_unit_scale))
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
		params.entry_status = item.id
		orderList.value = []
		getOrderList()
	})
	
	const handleDetail = ((id) =>{
		uni.navigateTo({
			url: `/pages/warehouse/return/detail?id=${id}&warehouse=` + params.warehouse_id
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
		mallOrderInboundRefundList(params).then(res => {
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
				display: flex;
				align-items: center;
				height: 70rpx;

				.search_btn {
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
					background-color: #f3f4f6;

					.goods_item {
						border-bottom: 6rpx dashed #fa685d;

						.cell_item_top {
							padding: 10rpx 0rpx;
							display: flex;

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

								.name {
									margin-bottom: 10rpx;
								}

								.num {
									margin-top: 10rpx;
									display: flex;
									align-items: center;

									text {
										font-size: 26rpx;
									}

									input {
										padding: 5rpx 10rpx;
										border-bottom: 1rpx solid #ebecee;
										font-size: 26rpx;
										background-color: #fff;
										flex: 1;
									}
								}

								.time {
									margin-top: 5rpx;
									display: flex;
									align-items: center;

									view {
										padding: 0rpx 15rpx;
										display: flex;
										align-items: center;
										justify-content: center;
										height: 50rpx;
										background-color: #00a0ac;
										color: #fff;
										font-size: 26rpx;
									}
								}
							}
						}

						.cell_item_bottom {
							flex: 1;

							.time_item {
								position: relative;
								margin-bottom: 10rpx;
								padding: 0rpx 5rpx;
								font-size: 26rpx;
								border-radius: 5rpx;
								background-color: #fff;

								.time_input {
									display: flex;
									align-items: center;
									position: relative;

									input {
										padding: 8rpx;
										border-bottom: 1rpx solid #ececec;
										font-size: 26rpx;
										flex: 1;
									}
								}

								.del {
									position: absolute;
									top: 0rpx;
									right: 0rpx;

									image {
										width: 45rpx;
										height: 45rpx;
										vertical-align: bottom;
									}
								}
							}
						}
					}
				}

				.cell {
					display: flex;
					align-items: center;
					width: 100%;

					.must {
						margin-bottom: 10rpx;
					}

					input {
						flex: 1;
						margin-right: 10rpx;
						padding: 10rpx 20rpx;
						font-size: 26rpx;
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
						background-color: #6fcb28;
						color: #fff;
					}

					view:nth-child(1) {
						background-color: #fff;
						border: 1rpx solid #dddddd;
						color: #666;
					}

					.active {
						background-color: #ccc;
						color: #fff;
					}
				}

			}
		}
	}
</style>