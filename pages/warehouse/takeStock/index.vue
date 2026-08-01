<template>
	<view class="box">
		<bc-title title="盘点" :text="ckName ? ('(' + ckName + ')') : ''" :showBack="true" rightBtn="新增商品"
			@rightClick="handleRightClick"></bc-title>
		<view class="test">
			<view class="search">
				<view class="search_item">
					<up-search shape="square" placeholder="请输入商品名称/条码" v-model="params.goods_keyword" height="60rpx" :clearabled="true"
						@search="handleSearch" @custom="handleSearch"></up-search>
				</view>
				<view class="search_calss" @click="handleClickInput">
					仓库
				</view>
			</view>
		</view>
		<view class="content" :style="{ 'paddingTop': '108rpx'}">
			<view style="border-bottom: 1rpx solid #f8f8f8;" v-for="(item,index) in goodsData" :key="item.goods_id"
				@click="handleClick(item,index)">
				<view class="item">
					<view class="title">
						<text class="bc-line-2">{{item.goods.goods_name}}</text>
					</view>
					<view class="info">
						<view class="img">
							<bc-image :src="item.goods.goods_image" width="120" height="120" radius="10"></bc-image>
						</view>
						<view class="info_content">
							<view class="info_item" v-if="item.goods.goods_brand">
								<view>商品品牌：</view>
								<view>{{item.goods.goods_brand}}</view>
							</view>
							<view class="info_item" v-if="item.goods.goods_unit">
								<view>商品单位：</view>
								<view>{{item.goods.goods_unit ? (item.goods.goods_unit + (item.goods.goods_unit_name && item.goods.goods_unit_name.length > 2 ? item.goods.goods_unit_name.slice(0,item.goods.goods_unit_name.indexOf('/')) : '') + ' x ' + (item.goods.goods_unit_scale + item.goods.goods_spec)) : ''}}</view>
							</view>
							<view class="info_item">
								<view>库&emsp;&emsp;存：</view>
								<view style="display: flex;align-items: center;flex-wrap: wrap;">
									<text>{{item.goods_stock}}</text>
									<view style="margin-left: 15rpx;" v-if="item.goods.goods_unit_scale !== 0 && item.goods.goods_unit_scale !== null">
										({{parseInt(Number(item.goods_stock) / Number(item.goods.goods_unit_scale)) ? parseInt(Number(item.goods_stock) / Number(item.goods.goods_unit_scale)) : 0}}{{item.goods.goods_unit_scale || item.goods.goods_unit_scale == '0' ? '件' : ''}}{{(item.goods_stock % item.goods.goods_unit_scale) ? (item.goods_stock % item.goods.goods_unit_scale + (item.goods.goods_unit_name ? item.goods.goods_unit_name.slice(item.goods.goods_unit_name.indexOf('/')+1) : '')) : ''}})
									</view>
								</view>
							</view>
							<view class="info_item" v-if="item.goods_stock <= 0">
 							    <view>库存状态：</view>
 							    <view style="color: red;">(库存告急)</view>
 						    </view>
							<view class="info_item" v-if="item.goods_inventory_time">
								<view>上次盘点：</view>
								<view>{{item.goods_inventory_time}}</view>
							</view>
							<view class="info_item" v-if="item.inventory_check === '已盘点'">
								<view>今日已盘点：</view>
								<view><up-icon name="checkmark-circle-fill" color="#00a0ac" size="36rpx"></up-icon></view>
							</view>
						</view>
					</view>
				</view>
			</view>
			<bc-loadmore :status="loadStatus" bgColor="#f8f8f8"></bc-loadmore>
		</view>
		<up-popup :show="popupShow" mode="bottom" @close="popupClose">
			<view class="pop">
				<view class="name">
					{{goods.goods_name}}
				</view>
				<view class="cell">
					<view class="must">
						商品单位:
					</view>
					<view class="item">
						{{goods.goods_unit ? (goods.goods_unit + (goods.goods_unit_name.length > 2 ? goods.goods_unit_name.slice(0,goods.goods_unit_name.indexOf('/')) : '') + ' x ' + (goods.goods_unit_scale + goods.goods_spec)) : ''}}
					</view>
				</view>
				<view class="cell">
					<view class="must">
						库存数量({{goods.goods_spec.split('/')[0]}}):
					</view>
					<view class="item">
						{{goods.count}}
					</view>
				</view>
				<view class="cell">
					<view class="must">
						实际数量(件):
					</view>
					<view class="item">
						<input border="none" placeholder="件数换算个数" type="number" :value="goods.goodsNum" @input="handleConversion($event, goods, goods.goods_unit_scale, 'goods_count')"></input>
					</view>
				</view>
				<view class="cell">
					<view style="width: 250rpx;">
						<text class="must bc-opacity">数量换算</text>({{goods.goods_spec.split('/')[0]}}):
					</view>
					<view class="item">
						<input type="number" placeholder="请输入实际数量" border="none"
							v-model="goods.goods_count"></input>
					</view>
				</view>
				<view class="time">
					<view class="time_title">
						<view class="must">
							生产批次:
						</view>
						<view class="tiem_btn" @click="handleAddTime">
							添加生产批次
						</view>
					</view>
					<view class="time_content">
						<view class="time_item" v-for="(it, i) in timeList" :key="i">
							<view class="time_input" @click="handleSelectTime(i)">
								<text class="bc-must-new">生产日期：</text>
								<input placeholder="请选择生产日期" style="pointer-events: none;" disabled type="text" v-model="it.manufacture_date" />
							</view>
							<view class="time_input">
								<text class="bc-must-new">质保期限(月)：</text>
								<input placeholder="请填写质保期限" type="number" v-model="it.warranty"/>
							</view>
							<view class="time_input">
								<text class="bc-must-new">商品数量(件)：</text>
								<input style="flex: 1;" placeholder="件数换算个数" type="number" :value="it.goodsNum" @input="handleConversion($event, it, goods.goods_unit_scale, 'goods_count')" />
							</view>
							<view class="time_input">
								<text class="bc-opacity">数量换算</text>({{goods.goods_spec.split('/')[0]}})：
								<input placeholder="请填写商品数量" type="number" v-model="it.goods_count"/>
								<text v-if="it.unshipped_count">(剩余{{it.unshipped_count}}{{goods.goods_spec.split('/')[0]}})</text>
							</view>
							<view class="del" @click="handleDel(it, i)">
								<image src="/static/images/fail.png" mode=""></image>
							</view>
						</view>
					</view>
				</view>
				
				<view class="cell">
					<view class="must">
						备注:
					</view>
					<view class="item">
						<input placeholder="请输入备注" border="none" v-model="goods.note"></input>
					</view>
				</view>
				<view class="cell" v-if="goodsData && goodsData.length > 0">
					<view class="must">
						最近盘点时间:
					</view>
					<view class="item">
						{{goods.goods_inventory_time}}
					</view>
				</view>
				<view class="btn">
					<view class="" style="background-color: #e44d44;" @click="popupShow = false">
						取消
					</view>
					<view class="" @click="handleAdd">
						确认盘点
					</view>
				</view>
			</view>
		</up-popup>
		<bc-picker :defaultIndex="defaultIndex" keyName="warehouse_name" @cancel="showpicker = false" @commit="handleConfirm1" :show="showpicker"
			:columns="warehouseData" :closeOnClickOverlay="true" @close="showpicker = false"></bc-picker>
		<up-popup :show="showScan" mode="bottom" :round="10"  @close="showScan = false">
			<view class="lately_title">选择商品</view>
			<scroll-view class="lately" :scroll-y="true">
			    <view class="item" v-for="item in scanList" :key="item.goods_id" @click="handleScanCommit(item)">
			    	<view class="img">
						<bc-image :src="item.goods_image" width="120" height="120" radius="10"></bc-image>
			    	</view>
					<view class="info">
						<view class="info_item">
							<view class="view1">商品品牌:</view>
							<view class="view2">{{item.goods_brand}}</view>
						</view>
						<view class="info_item">
							<view class="view1">商品名称:</view>
							<view class="view2">{{item.goods_name}}</view>
						</view>
						<view class="info_item">
							<view class="view1">商品单位:</view>
							<view class="view2 bc-line-2">{{item.goods_unit ? (item.goods_unit + (item.goods_unit_name && item.goods_unit_name.length > 2 ? item.goods_unit_name.slice(0,item.goods_unit_name.indexOf('/')) : '') + ' x ' + (item.goods_unit_scale + item.goods_spec)) : ''}}</view>
						</view>
						<view class="info_item">
							<view class="view1">库存:</view>
							<view class="view2">{{item.goods_stock}}</view>
						</view>
						<view class="info_item">
							<view class="view1" style="font-size: 25rpx;color: #333;">最近盘点时间:</view>
							<view class="view2" style="font-size: 25rpx;color: #333;">{{item.goods_inventory_time}}</view>
						</view>
					</view>
			    </view>
			</scroll-view>
		</up-popup>
		<up-datetime-picker closeOnClickOverlay @cancel="showTime3 = false" @confirm="handleConfirm4" :show="showTime3"
			v-model="value3" mode="date"></up-datetime-picker>
	</view>
</template>

<script setup>
	import { getTimes } from '@/utils/tools.js'
	import {
		merchantWarehouseGoodsList,
		warehouseList,
		goodsInventoryV2,
		merchantGoodsWarehouseInfoAggregationByDateView
	} from '@/api/warehouse.js'
	
	const defaultIndex = ref([0])
	const loadStatus = ref('loading')
	const statusBarHeight = ref(0)
	const showPop = ref(false)
	const popupShow = ref(false)
	const params = reactive({
    	goods_keyword: "",
    	desc: "123",
    	order_by: "",
    	page: 1,
    	size: 20,
    	warehouse_id: "",
    	role_template : 7
    })
	const goodsData = ref([])
	const goods = reactive({
    	goods_name: '',
    	goods_id: '',
    	goods_count: '',
    	note: '',
    	goods_inventory_time: '',
    	count: '',
    	goods_brand: '',
    	goods_unit: '',
    	goods_unit_name: '',
    	goods_unit_scale: '',
    	goods_spec: ''
    })
	const showpicker = ref(false)
	const warehouseData = ref([])
	const showScan = ref(false)
	const scanList = ref([])
	const ckName = ref('')
	const timeList = ref([])
	const showTime3 = ref(false)
	const value3 = ref(Date.now())
	const selectIndex = ref('')
	
	onLoad(() =>{
		statusBarHeight.value = uni.getSystemInfoSync()['statusBarHeight'];
		getWarehouseList()
		
		uni.$on('editStockUpdate', (data) => {
			editStock()
		})
	})
	
	onUnload(() =>{
		uni.$off('editStockUpdate');
	})
	
	onHide(() =>{
		showPop.value = false
	})
	
	onReachBottom(() =>{
		if (loadStatus.value != 'loadmore') {
			return false
		}
		loadStatus.value = 'loading'
		params.page += 1
		setTimeout(() => {
			getList()
		}, 100);
	})
	
	const handleConversion = ((e, item, scale, type) =>{
		item.goodsNum = Math.abs(e.detail.value)
		item[type] = Math.round(Math.abs(e.detail.value) * scale);
	})
	
	const handleConfirm4 = ((e) =>{
		timeList.value[selectIndex.value].manufacture_date = getTimes(e.value)
		showTime3.value = false
	})
	
	const handleSelectTime = ((index) =>{
		selectIndex.value = index
		showTime3.value = true
	})
	
	const handleAddTime = (() =>{
		timeList.value.unshift({
			manufacture_date: '',
			warranty: '',
			goods_count: ''
		})
	})
	
	const handleDel = ((it, i) =>{
		timeList.value.splice(i, 1)
	})
	
	const editStock = (() =>{
		params.page = 1
		goodsData.value = []
		getList()
	})
	
	const handleRightClick = (() =>{
		uni.navigateTo({
			url: "/pages/warehouse/takeStock/editStock"
		})
	})
	
	const handleClickInput = (() =>{
		showpicker.value = true
	})
	
	const handleAdd = (() =>{
		if(!goods.goods_count && goods.goods_count !== 0){
			goods.goods_count = goods.count
		}
		let isTrue = checkGoodsList(timeList.value)
		if(!isTrue.valid){
			uni.$u.toast(isTrue.error);
			return
		}
		let num = timeList.value.reduce((sum, item) => sum + Number(item.goods_count), 0)
		if(num > goods.goods_count){
			uni.$u.toast('生产批次累积商品数量不能大于' + goods.goods_count);
			return
		}
		popupShow.value = false
		uni.showLoading({
			title: '盘点中'
		});
		let obj = {
			goods_id: goods.goods_id,
			goods_count: goods.goods_count,
			note: goods.note,
			warehouse_id: params.warehouse_id,
			warehouse_info_list: timeList.value
		}
		goodsInventoryV2(obj).then(res => {
			uni.$u.toast('盘点成功');
			goods.note = ''
			params.page = 1
			goodsData.value = []
			getList()
			uni.setStorageSync('isUpdate',true)
		}).catch(err => {
			uni.$u.toast(err.msg);
			goods.note = ''
		}).finally(() =>{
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
		        return { valid: false, error: '质保期限不能为空且需为正整数' };
		    }
			const goods_count = parseInt(item.goods_count);
			if (!item.goods_count || isNaN(goods_count) || goods_count <= 0 || goods_count.toString() !== item.goods_count.toString()) {
			    return { valid: false, error: '商品数量不能为空且需为正整数' };
			}
		}
		return { valid: true };
	})
	
	const handleClick = ((item, index) =>{
		goods.goods_name = item.goods.goods_name
		goods.goods_id = item.goods.goods_id
		goods.goods_count = ''
		goods.count = item.goods_stock
		goods.goods_inventory_time = item.goods_inventory_time
		goods.goods_brand = item.goods.goods_brand
		goods.goods_unit = item.goods.goods_unit  
		goods.goods_unit_name = item.goods.goods_unit_name  
		goods.goods_unit_scale = item.goods.goods_unit_scale  
		goods.goods_spec = item.goods.goods_spec
		goods.goodsNum = ''
		
		if(item.warehouse_info.length > 0){
			timeList.value = item.warehouse_info.map((it) => {
				return {
					manufacture_date: it.manufacture_date,
					warranty: it.warranty,
					goods_count: it.unshipped_count,
					unshipped_count: it.unshipped_count,
					goodsNum: ''
				}
			})
		}else{
			timeList.value = []
		}
		popupShow.value = true
	})
	
	const handleScanCommit = ((item) =>{
		showScan.value = false
		setTimeout(() =>{
			goods.goods_id = item.goods_id
			goods.goods_count = ''
			goods.count = item.goods_stock
			goods.goods_inventory_time = item.goods_inventory_time
			goods.goods_name = item.goods_name
			goods.goods_brand = item.goods_brand
			goods.goods_unit = item.goods_unit  
			goods.goods_unit_name = item.goods_unit_name  
			goods.goods_unit_scale = item.goods_unit_scale  
			goods.goods_spec = item.goods_spec
			goods.goodsNum = ''
			popupShow.value = true
		})
	})
	
	const handleConfirm1 = ((e,index) =>{
		defaultIndex.value = [index]
		params.warehouse_id = e.warehouse_id
		showpicker.value = false
		params.page = 1
		goodsData.value = []
		getList()
		if(e.warehouse_name){
			if(e.warehouse_name.length > 5){
				ckName.value = e.warehouse_name.slice(0, 5) + '...'
			}else{
				ckName.value = e.warehouse_name
			}
		}
	})
	
	const popupClose = (() =>{
		popupShow.value = false
	})
	
	const handleSearch = (() =>{
		params.page == 1
		goodsData.value = []
		getList()
	})
	
	const getList = ((item) =>{
		if(!params.warehouse_id) {
			uni.$u.toast('暂无仓库');
			loadStatus.value = 'empty';
			return
		}
		loadStatus.value = 'loading';
		merchantWarehouseGoodsList(params).then(res => {
			if (item) {
				if (res.list.length > 0) {
					goodsData.value = res.list
				} else {
					uni.$u.toast('暂无该商品信息');
				}
			} else {
				if (params.page == 1) {
					uni.pageScrollTo({
					    scrollTop: 0,//滚动到页面的目标位置
					    duration: 0
					});
					goodsData.value = res.list
				} else {
					goodsData.value = [...goodsData.value, ...res.list]
				}
				if (goodsData.value.length === 0) {
					loadStatus.value = 'empty';
				} else if (res.list.length < params.size) {
					loadStatus.value = 'nomore';
				} else if (res.count === goodsData.value.length) {
					loadStatus.value = 'nomore';
				} else {
					loadStatus.value = 'loadmore';
				}
			}
		}).catch(err => {
			console.log(err, 'dasd');
			uni.$u.toast(err.msg);
		})
	})
	
	const getWarehouseList = (() =>{
		warehouseList().then(res => {
			if(res.length <= 0) {
				uni.$u.toast('暂无仓库');
				loadStatus.value = 'empty';
				return
			}
			warehouseData.value= res.list
			params.warehouse_id = warehouseData.value[0].warehouse_id
			getList()
			
			if(warehouseData.value[0].warehouse_name){
				if(warehouseData.value[0].warehouse_name.length > 5){
					ckName.value = warehouseData.value[0].warehouse_name.slice(0, 5) + '...'
				}else{
					ckName.value = warehouseData.value[0].warehouse_name
				}
			}
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
</script>

<style>
	page{
		background-color: #f8f8f8;
	}
</style>
<style lang="scss" scoped>
	.navBarBox {
		position: fixed;
		left: 0;
		top: 0;
		width: 100%;
		display: flex;
		background-color: #f8f8f8;
		z-index: 99999999;

		.navBar {
			width: 100%;
			padding: 0rpx 20rpx 50rpx;
			padding-bottom: 8rpx;
			display: flex;
			flex-direction: row;
			justify-content: space-between;
			align-items: center;

			.btn {
				height: 82rpx;
				line-height: 82rpx;
				margin-right: 10rpx;
				font-size: 28rpx;
			}
		}
	}


	.box {
		width: 100%;
		background-color: #f8f8f8;

		::v-deep .u-tabs__wrapper__nav__item {
			width: 33% !important;
			background-color: #fff;
		}

		::v-deep .u-tabs {
			width: 100% !important;
		}

		.test {
			position: fixed;
			left: 0;
			width: 100%;
			z-index: 999;

			.tabs {
				padding: 0rpx 20rpx;
				display: flex;
				align-items: center;
				justify-content: space-between;
				width: 100%;
				height: 88rpx;
				font-size: 28rpx;
				box-sizing: border-box;
				border-top: 1rpx solid #f8f8f8;
				border-bottom: 1rpx solid #f8f8f8;
				background-color: #fff;

			}

			.search {
				padding: 10rpx 30rpx;
				display: flex;
				justify-content: space-between;
				align-items: center;
				width: 100%;
				height: 88rpx;
				color: #00a0ac;
				background-color: #fff;
				box-sizing: border-box;
				border-bottom: 1rpx solid #f8f8f8;

				.search_item {
					flex: 1;
				}

				.search_qr {
					margin: 0rpx 10rpx;
				}

				.search_calss {
					font-size: 28rpx;
				}
			}
		}

		.content {
			padding: 0rpx 20rpx;
			padding-top: 88rpx;
			width: 100%;

			.item {
				margin-bottom: 20rpx;
				padding: 15rpx 20rpx;
				width: 100%;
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
				}
							
				.info {
					padding: 0rpx 10rpx;
					display: flex;
					
					width: 100%;
					font-size: 26rpx;
					color: #92959b;
					.img{
						image{
							width: 100rpx;
							height: 100rpx;
							border-radius: 10rpx;
						}
					}
					.info_content{
						margin-left: 20rpx;
						flex: 1;
						.info_item{
							margin-bottom: 2rpx;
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
			}

			.check {
				padding: 10rpx;
				margin-bottom: 20rpx;
				display: flex;
				justify-content: space-between;
				align-items: center;
				width: 100%;
				background-color: #f8f8f8;
				border-radius: 20rpx;
				box-sizing: border-box;

				.text {
					margin-left: 20rpx;
					font-size: 26rpx;
				}
			}

			.time {
				margin-bottom: 20rpx;
				font-size: 26rpx;
				color: #666;
			}
		}

		.pop {
			padding: 20rpx 20rpx 0rpx;
			box-sizing: border-box;
			color: #333;

			.name {
				margin: 0 auto;
				margin-bottom: 20rpx;
				width: 600rpx;
				font-size: 32rpx;
				font-weight: 500;
				text-align: center;
			}

			.cell {
				padding: 15rpx 0rpx;
				display: flex;
				align-items: center;
				justify-content: space-between;
				width: 100%;
				font-size: 28rpx;
				box-sizing: border-box;
				border-bottom: 1rpx solid #f8f8f8;

				.must::before {
					content: '*';
					color: #f00;
					padding-right: 6rpx;
				}

				.must {
					width: 250rpx;
				}

				.item {
					flex: 1;
					input{
						font-size: 28rpx;
					}
				}
			}
			.time{
				padding: 25rpx 0rpx;
				border-bottom: 1rpx solid #f8f8f8;
				.time_title{
					margin-bottom: 10rpx;
					display: flex;
					align-items: center;
					font-size: 28rpx;
					.must::before {
						content: '*';
						color: #f00;
						padding-right: 6rpx;
						font-size: 28rpx;
					}
					.must {
						width: 250rpx;
					}
					.tiem_btn{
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
				
				.time_content{
					padding: 0rpx 20rpx;
					margin-right: 10rpx;
					max-height: 30vh;
					overflow-y: scroll;
					flex: 1;
					.time_item{
						position: relative;
						margin-bottom: 5rpx;
						padding: 0rpx 5rpx;
						font-size: 26rpx;
						background-color: #f3f4f6;
						border-radius: 5rpx;
						.time_input{
							display: flex;
							align-items: center;
							position: relative;
							input{
								padding: 8rpx;
								border-bottom: 1rpx solid #ececec;
								font-size: 26rpx;
								flex: 1;
							}
						}
						.del{
							position: absolute;
							top: 0rpx;
							right: 0rpx;
							image{
								width: 45rpx;
								height: 45rpx;
								vertical-align: bottom;
							}
						}
					}
				}
			}

			.btn {
				width: 100%;
				display: flex;
				justify-content: space-around;
				align-items: center;

				view {
					margin: 30rpx 0rpx;
					padding: 20rpx 40rpx;
					box-sizing: border-box;
					text-align: center;
					background-color: #00a0ac;
					color: #fff;
					font-size: 28rpx;
					border-radius: 10rpx;
				}
			}
		}

		.btn1 {
			padding: 10rpx 30rpx;
			position: fixed;
			right: 40rpx;
			bottom: 100rpx;
			background-color: #00a0ac;
			color: #fff;
			font-size: 28rpx;
			box-sizing: border-box;
			border-radius: 10rpx;
		}
		.lately_title{
			padding: 20rpx 0rpx;
			box-sizing: border-box;
			width: 100%;
			text-align: center;
			font-size: 27rpx;
			font-weight: bold;
			background-color: #fff;
			border-radius: 40rpx 40rpx 0rpx 0rpx;
		}
		.lately{
			display: flex;
			flex-direction: column;
			align-items: center;
			justify-content: center;
			padding: 10rpx 30rpx 20rpx;
			box-sizing: border-box;
			width: 100%;
			height: 750rpx;
			overflow-y: scroll;
			.item{
				margin-bottom: 20rpx;
				padding-bottom: 10rpx;
				box-sizing: border-box;
				display: flex;
				align-items: center;
				justify-content: space-between;
				border-bottom: 1rpx solid #d6d6d6;
				.img{
					margin-right: 20rpx;
					image{
						width: 120rpx;
						height: 120rpx;
						border-radius: 10rpx;
					}
				}
				.info{
					flex: 1;
					font-size: 28rpx;
					.info_item{
						width: 100%;
						display: flex;
						justify-content: space-between;
						font-size: 28rpx;
						.view2{
							margin-left: 20rpx;
							flex: 1;
						}
					}
				}
			}
		}
	}

	.active {
		color: #00a0ac;
	}
</style>