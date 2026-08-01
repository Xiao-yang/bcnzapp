<template>
	<view class="box">
		<bc-title :title="title" :text="ckName ? ('(' + ckName + ')') : ''" :showBack="true" :rightBtn="goodsParams.document_type == '1' ? '入库记录' : '出库记录'"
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
		<view class="content">
			<view :class="['item', item.isCheck ? 'active' : '']" v-for="(item,index) in goodsData" :key="item.goods_id"
			    @click="handleClick(item,index)">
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
						<view class="info_item">
							<view>创建时间：</view>
							<view>{{item.goods.c_time}}</view>
						</view>
					</view>
				</view>
			</view>
			<bc-loadmore :status="loadStatus" bgColor="#f8f8f8"></bc-loadmore>
		</view>
		<view class="btn1">
			<view class="" @click="handleCommit">
				已选 {{selectGoods.length}} 件商品
			</view>
		</view>
		
		<up-popup :show="popupShow" mode="bottom" @close="popupClose">
			<view class="pop">
				<view class="cell">
					<view class="">
						操作类型：
					</view>
					<view class="item">
						{{goodsParams.document_type == 1 ? "入库" : "出库"}}
					</view>
				</view>
				<view class="cell">
					<view class="cell_goods">
						<view class="cell_item" v-for="(item, index) in selectGoods" :key="item.id">
							<view class="cell_item_top">
								<view class="cell_img">
									<bc-image :src="item.goods.goods_image" width="120" height="120" radius="10"></bc-image>
								</view>
								<view class="info">
									<view class="name bc-line-1">
										{{item.goods.goods_name}}
									</view>
									<view class="name">
										当前库存：{{item.goods_stock}} {{item.goods.goods_spec ? `${item.goods.goods_spec.split('/')[0]}` : ''}}
										<text v-if="item.goods_stock<=0" style="color: red;font-size: 25rpx;">(库存告急)</text>
									</view>
									<view class="info_item" v-if="item.goods.goods_unit">
										商品单位：{{item.goods.goods_unit ? (item.goods.goods_unit + (item.goods.goods_unit_name && item.goods.goods_unit_name.length > 2 ? item.goods.goods_unit_name.slice(0,item.goods.goods_unit_name.indexOf('/')) : '') + ' x ' + (item.goods.goods_unit_scale + item.goods.goods_spec)) : ''}}
									</view>
									<view class="count" style="position: relative;">
										<text class="bc-must-new">{{goodsParams.document_type == 1 ? "入库" : "出库"}}数量：</text><input style="flex: 1;" placeholder="件数换算个数" type="number" :value="item.goodsNum" @input="handleConversion($event, item, item.goods.goods_unit_scale)" />件
									</view>
									<view class="count">
										<text class="bc-opacity">数量换算：</text><input placeholder="请填写" type="number" v-model="item.count"/> {{item.goods.goods_spec ? `${item.goods.goods_spec.split('/')[0]}` : ''}}
									</view>
									<view class="time">
										生产批次：
										<view class="" @click="handleAddTime(index)">
											添加生产批次
										</view>
									</view>
								</view>
								<view class="cell_btn" @click="handleDel(item, index)">
									移除
								</view>
							</view>
							<view class="cell_item_bottom" v-if="item.warehouse_info.length > 0">
								<view class="time_item" v-for="(it, i) in item.warehouse_info" :key="i">
									<view class="time_input" @click="handleSelectTime(index, i)">
										<text class="bc-must-new">生产日期：</text>
										<input placeholder="请选择生产日期" style="pointer-events: none;" disabled type="text" v-model="it.manufacture_date" />
									</view>
									<view class="time_input">
										<text class="bc-must-new">质保期限(月)：</text>
										<input placeholder="请填写质保期限" type="number" v-model="it.warranty"/>
									</view>
									<view class="time_input">
										<text class="bc-must-new">商品数量(件)：</text>
										<input style="flex: 1;" placeholder="件数换算个数" type="number" :value="it.goodsNum" @input="handleConversion($event, it, item.goods.goods_unit_scale)" />
									</view>
									<view class="time_input">
										<text class="bc-opacity">数量换算</text>({{item.goods.goods_spec.split('/')[0]}})：
										<input placeholder="请填写商品数量" type="number" v-model="it.count"/>
										<text v-if="it.unshipped_count">(剩余{{it.unshipped_count}}{{item.goods.goods_spec.split('/')[0]}})</text>
									</view>
									<view class="del" @click="handleDelTime(index, i)">
										<image src="/static/images/fail.png" mode=""></image>
									</view>
								</view>
							</view>
						</view>
					</view>
				</view>
				<view class="cell">
					<view class="">
						备注：
					</view>
					<view class="item">
						<up-input type="text" placeholder="请输入备注" border="none"
							v-model="goodsParams.note"></up-input>
					</view>
				</view>
				<view class="cell">
					<view class="">
						相关图片：
					</view>
					<view class="item">
						<bc-upload-image :multiple="true" :maxCount="3" :imgList="fileList3" @success="uploadSuccess" @delete="uploadDelete"></bc-upload-image>
					</view>
				</view>
				
				<view class="btn">
					<view class="" style="background-color: #e44d44;" @click="popupShow = false">
						取消
					</view>
					<view :class="[isCommit ? 'active' : '']" @click="handleAdd">
						确认
					</view>
				</view>
			</view>
		</up-popup>
		<bc-picker :defaultIndex="defaultIndex" keyName="warehouse_name" @cancel="showpicker = false" @commit="handleConfirm1" :show="showpicker"
			:columns="warehouseData" :closeOnClickOverlay="true" @close="showpicker = false"></bc-picker>
		<up-datetime-picker closeOnClickOverlay @cancel="showTime3 = false" @confirm="handleConfirm4" :show="showTime3"
			v-model="value3" mode="date"></up-datetime-picker>
	</view>
</template>

<script setup>
	import { getTimes } from '@/utils/tools.js'
    import {
		merchantWarehouseGoodsList,
		warehouseList,
		merchantWarehouseInventoryChange
	} from '@/api/warehouse.js'
	
	const title = ref('')
	const defaultIndex = ref([0])
	const loadStatus = ref('loading')
	const statusBarHeight = ref(0)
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
	const goodsParams = reactive({
    	document_type: "1",
    	warehouse_id: "",
    	note: "",
    	images_list: [],
    	goods_list: [],
    })
	const selectGoods = ref([])
	const showpicker = ref(false)
	const warehouseData = ref([])
	const showScan = ref(false)
	const scanList = ref([])
	const ckName = ref('')
	const fileList3 = ref([])
	const isCommit = ref(false)
	const showTime3 = ref(false)
	const value3 = ref(Date.now())
	const selectIndex = ref('')
	const selectIndex1 = ref('')
	
	onLoad((options) =>{
		statusBarHeight.value = uni.getSystemInfoSync()['statusBarHeight'];
		if(options.type === '1'){
			title.value = '商品入库'
			goodsParams.document_type = '1'
		}else{
			title.value = '商品出库'
			goodsParams.document_type = '2'
		}
		getWarehouseList()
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
	
	const handleRightClick = (() =>{
		uni.navigateTo({
			url: "/pages/warehouse/inventory/recordList?type=" + goodsParams.document_type
		})
	})
	
	const handleConversion = ((e, item, scale) =>{
		item.goodsNum = Math.abs(e.detail.value)
		item.count = Math.round(Math.abs(e.detail.value) * scale);
	})
	
	const handleConfirm4 = ((e) =>{
		selectGoods.value[selectIndex.value].warehouse_info[selectIndex1.value].manufacture_date = getTimes(e.value)
		showTime3.value = false
	})
	
	const handleSelectTime = ((index, i) =>{
		selectIndex.value = index
		selectIndex1.value = i
		showTime3.value = true
	})
	
	const handleAddTime = ((index) =>{
		selectGoods.value[index].warehouse_info.unshift({
			manufacture_date: '',
			warranty: '',
			count: ''
		})
	})
	
	const handleDelTime = ((index, i) =>{
		selectGoods.value[index].warehouse_info.splice(i, 1)
	})
	
	
	const handleAdd = (() =>{
		if(isCommit.value) return
		// 检查是否存在 count 字段且大于 0
		const checkArray = (arr) => {
		  return arr.every(obj => {
		    return obj.hasOwnProperty('count') && obj.count > 0;
		  });
		};
		if(!checkArray(selectGoods.value)){
			uni.$u.toast('商品数量不能为空，且需大于零');
			return
		}
		let newArr = selectGoods.value.map(item => {
			return{
				goods_id: item.goods.goods_id,
				goods_count: Number(item.count),
				warehouse_info: item.warehouse_info.length > 0 ? item.warehouse_info.map(it => ({
					manufacture_date: it.manufacture_date,
					warranty: it.warranty,
					goods_info_count: it.count
				})) : []
			}
		})
		let isTrue = validateGoodsData(newArr)
		if(!isTrue.valid){
			uni.$u.toast(isTrue.error);
			return
		}
		goodsParams.warehouse_id = params.warehouse_id
		goodsParams.images_list = fileList3.value.map(item => item.url)
		goodsParams.goods_list = newArr
		isCommit.value= true
		uni.showLoading({
			title: '操作中'
		});
		merchantWarehouseInventoryChange(goodsParams).then(res => {
			uni.$u.toast('操作成功');
			params.page = 1
			goodsData.value = []
			fileList3.value = []
			selectGoods.value.forEach(item =>{
				item.goodsNum = ''
				if(item.warehouse_info.length > 0){
					item.warehouse_info.forEach(it =>{
						it.goodsNum = ''
					})
				}
			})
			nextTick(() =>{
				selectGoods.value = []
				goodsParams.images_list = []
				goodsParams.note = ""
				popupShow.value = false
				getList()
			})
		}).catch(err => {
			uni.$u.toast(err.msg);
		}).finally(() =>{
			isCommit.value= false
			uni.hideLoading();
		})
	})
	
	const validateGoodsData = ((goodsList) =>{
		for (let item of goodsList) {
		    let totalGoodsInfoCount = 0;
		    for (let warehouse of item.warehouse_info) {
		        if (!warehouse.manufacture_date) {
		            return { valid: false, error: `生产日期不能为空` };
		        }
				const warranty = parseInt(warehouse.warranty);
				if (!warehouse.warranty || isNaN(warranty) || warranty <= 0 || warranty.toString() !== warehouse.warranty.toString()) {
				    return { valid: false, error: '质保期限不能为空且需为正整数' };
				}
				const goods_count = parseInt(warehouse.goods_info_count);
				if (!warehouse.goods_info_count || isNaN(goods_count) || goods_count <= 0 || goods_count.toString() !== warehouse.goods_info_count.toString()) {
				    return { valid: false, error: '商品数量不能为空且需为正整数' };
				}
		        totalGoodsInfoCount += Number(warehouse.goods_info_count);
		    }
		    if (totalGoodsInfoCount > item.goods_count) {
		        return { valid: false, error: `生产批次累积商品数量不能大于${item.goods_count}` };
		    }
		}
		return { valid: true };
	})
	
	const handleCommit = (() =>{
		if (selectGoods.value.length <= 0) {
			uni.$u.toast('请选择商品');
			return
		}
		popupShow.value = true
	})
	
	const handleClick = ((item, i) =>{
		if(selectGoods.value.length > 0){
			let index = selectGoods.value.findIndex(it => it.id === item.id)
			if(index !== -1){
				goodsData.value[i].isCheck = false
				selectGoods.value.splice(index, 1)
			}else{
				goodsData.value[i].isCheck = true
				let obj = {...item, count: ''}
				selectGoods.value.push(obj)
			}
		}else{
			goodsData.value[i].isCheck = true
			let obj = {...item, count: ''}
			selectGoods.value.push(obj)
		}
	})
	
	const handleDel = ((item, i) =>{
		if(selectGoods.value.length <= 1){
			uni.$u.toast('至少选择一个商品');
			return
		}
		selectGoods.value.splice(i, 1)
		let index = goodsData.value.findIndex(it => it.id === item.id)
		goodsData.value[index].isCheck = false
	})
	
	const handleConfirm1 = ((e,index) =>{
		selectGoods.value = []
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
	
	const getList = (() =>{
		loadStatus.value = 'loading';
		merchantWarehouseGoodsList(params).then(res => {
			if (params.page == 1) {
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
			
			if(selectGoods.value.length > 0){
				let goodsIdArr = new Set(selectGoods.value.map(item => item.id));  
				goodsData.value.forEach(item => {  
				    item.isCheck = goodsIdArr.has(item.id);  
				});  
			}
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
	
	const handleClickInput = (() =>{
		showpicker.value = true
	})
	
	const getWarehouseList = ((code) =>{
		warehouseList().then(res => {
			warehouseData.value = res.list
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
	
	const uploadSuccess = ((item) =>{
		fileList3.value.push({
			url: item
		})
	})
	
	const uploadDelete = ((item) =>{
		fileList3.value.splice(item.index, 1)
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
		
		::v-deep .u-upload{
			background-color: #fff;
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
			padding-top: 108rpx;
			padding-bottom: 110rpx;
			width: 100%;

			.item {
				margin-bottom: 20rpx;
				padding: 15rpx 20rpx;
				width: 100%;
				color: #333;
				background-color: #fff;
				border-radius: 20rpx;
				border-bottom: 1rpx solid #f8f8f8;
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
			
			.active{
				background-color: #dafbf2;
				border: 1rpx solid #00a0ac;
			}
		}

		.pop {
			padding: 20rpx 20rpx 20rpx;
			box-sizing: border-box;
			color: #333;

			.cell {
				padding: 15rpx 0rpx;
				display: flex;
				align-items: center;
				justify-content: space-between;
				width: 100%;
				font-size: 28rpx;
				box-sizing: border-box;
				border-bottom: 1rpx solid #f8f8f8;
				
				.cell_goods{
					padding: 10rpx;
					width: 100%;
					max-height: 50vh;
					font-size: 27rpx;
					overflow-y: scroll;
					background-color: #f3f4f6;
					.cell_item{
						border-bottom: 6rpx dashed #fa685d;
						.cell_item_top{
							padding: 10rpx 0rpx;
							display: flex;
							.cell_img{
								margin-right: 20rpx;
								image{
									width: 120rpx;
									height: 120rpx;
								}
							}
							.info{
								flex: 1;
								.count{
									margin-top: 5rpx;
									display: flex;
									align-items: center;
									input{
										margin-right: 10rpx;
										padding: 10rpx 20rpx;
										width: 60%;
										font-size: 26rpx;
										background-color: #fff;
										border-bottom: 1rpx solid #f8f8f8;
										flex: 1;
									}
								}
								.time{
									margin-top: 5rpx;
									display: flex;
									align-items: center;
									view{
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
							.cell_btn{
								padding: 0rpx 15rpx;
								height: 50rpx;
								line-height: 50rpx;
								font-size: 24rpx;
								background-color: #e44d44;
								color: #fff;
								border-radius: 5rpx;
							}
						}
						.cell_item_bottom{
							margin-top: 10rpx;
							flex: 1;
							.time_item{
								position: relative;
								margin-bottom: 10rpx;
								padding: 0rpx 5rpx;
								font-size: 26rpx;
								border-radius: 5rpx;
								background-color: #fff;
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
				}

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
				}
			}

			.btn {
				width: 100%;
				display: flex;
				justify-content: space-around;
				align-items: center;

				view {
					width: 40%;
					padding: 20rpx 40rpx;
					box-sizing: border-box;
					text-align: center;
					background-color: #00a0ac;
					color: #fff;
					font-size: 28rpx;
				}
				
				.active{
					background-color: #ccc;
					color: #fff;
				}
			}
		}

		.btn1 {
			position: fixed;
			left: 0;
			bottom: 0;
			width: 100%;
			height: 110rpx;
			background-color: #fff;
			border-top: 1rpx solid #f8f8f8;
					
			view {
				margin: 0 auto;
				display: flex;
				align-items: center;
				justify-content: center;
				margin-top: 15rpx;
				width: 90%;
				height: 80rpx;
				background-color: #00a0ac;
				color: #fff;
				font-size: 28rpx;
			}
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