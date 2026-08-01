<template>
	<view class="box">
		<bc-title title="销售单详情" :showBack="true"></bc-title>
		<view class="content">
			<view class="title">
				商品列表
			</view>
			<view class="goods_list" v-if="orderData.mall_order_goods_outbound_list">
				<view class="item" v-for="(item, index) in orderData.mall_order_goods_outbound_list.filter(it => it.warehouse && it.warehouse == warehouseId)" :key="index">
					<view class="img">
						<bc-image :src="item.goods_image" width="120" height="120" radius="10"></bc-image>
					</view>
					<view class="info">
						<view class="name">
							{{item.goods_name}}
						</view>
						<view class="price">
							<view class="left">
								<view class="">
									数量: {{item.count}}
								</view>
							</view>
						</view>
						<view class="price">
							已出库数：{{item.outbound_count}} 件
						</view>
						<view class="price">
							未出库数：{{item.unshipped_count}} 件
						</view>
					</view>
					<view class="icon">
					</view>
				</view>
			</view>
			
			<view class="cell">
				<view class="item1">
					<view class="title1">
						客户名称:
					</view>
					<view class="text">
						{{orderData.buyer_name}}
					</view>
					<view class="icon">
					</view>
				</view>
				<view class="item1">
					<view class="title1">
						客户电话:
					</view>
					<view class="text">
						{{orderData.buyer_phone}}
					</view>
					<view class="icon">
					</view>
				</view>
				<view class="item1">
					<view class="title1">
						客户地址:
					</view>
					<view class="text">
						{{(orderData.buyer_province + orderData.buyer_city + orderData.buyer_district + orderData.buyer_address)}}
					</view>
					<view class="icon">
					</view>
				</view>
			</view>
			
			<view class="cell" v-if="orderData.create_operator">
				<view class="item1">
					<view class="title1">
						操作人:
					</view>
					<view class="text">
						{{orderData.create_operator.name ? orderData.create_operator.name : ''}}
					</view>
					<view class="icon">
					</view>
				</view>
				<view class="item1">
					<view class="title1">
						操作人电话:
					</view>
					<view class="text">
						{{orderData.create_operator.phone ? orderData.create_operator.phone : ''}}
					</view>
					<view class="icon">
					</view>
				</view>
			</view>
			
			<view class="cell">
				<view class="item1">
					<view class="title1">
						单号:
					</view>
					<view class="text">
						{{orderData.order_no}}
					</view>
					<view class="icon">
					</view>
				</view>
				<view class="item1">
					<view class="title1">
						开单日期:
					</view>
					<view class="text">
						{{orderData.c_time}}
					</view>
					<view class="icon">
					</view>
				</view>
				<view class="item1">
					<view class="title1">
						备注:
					</view>
					<view class="text">
						{{orderData.buyer_note}}
					</view>
					<view class="icon">
					</view>
				</view>
			</view>
		
		    <view class="order_list" v-if="orderData.warehouse_entry && orderData.warehouse_entry.length > 0">
				<view class="title">
					出库单
				</view>
		    	<view class="order_box">
		    		<view class="order_item" v-for="(item, index) in orderData.warehouse_entry.filter(it => it.warehouse && it.warehouse == warehouseId)" :key="index">
		    			<view class="order_cell">
		    				<view class="">
		    					{{item.document_type === 2 ? '出库' : '入库'}}单号：
		    				</view>
							<view class="">
								{{item.code}}
							</view>
		    			</view>
						<view class="order_cell">
							<view class="">
								操作类型：
							</view>
							<view class="">
								{{item.document_type_info}}
							</view>
						</view>
						<view class="order_cell">
							<view class="">
								{{item.document_type === 2 ? '出库' : '入库'}}时间：
							</view>
							<view class="">
								{{item.c_time}}
							</view>
						</view>
		    			<view class="order_cell">
		    				<view class="">
		    					仓&emsp;&emsp;库：
		    				</view>
		    				<view class="">
		    					{{item.warehouse_name}}
		    				</view>
		    			</view>
						<view class="order_cell">
							<view class="">
								{{item.document_type === 2 ? '出库' : '入库'}}商品：
							</view>
							<view class="">
								<view class="goods" v-for="it in item.goods_list" :key="it.id">
									<bc-image :src="it.goods_snap.goods_image" width="80" height="80" radius="10"></bc-image>
									<view class="info">
										<view class="bc-line-2">
											{{it.goods_snap.goods_name}}
										</view>
										<view class="">
											{{it.goods_count}}
										</view>
									</view>
								</view>
							</view>
						</view>
						<view class="order_cell">
							<view class="">
								备&emsp;&emsp;注：
							</view>
							<view class="">
								{{item.note}}
							</view>
						</view>
						<view class="order_cell">
							<view class="">
								相关图片：
							</view>
							<view class="">
								<view class="imgs" @click="handlePreview(item.images_list)">
									<image :src="it" v-for="(it, i) in item.images_list" :key="i"></image>
								</view>
							</view>
						</view>
		    		</view>
		    	</view>
		    </view>
			
			<view class="order_list" v-if="orderData.express_list && orderData.express_list.length > 0">
				<view class="title">
					出库物流单
				</view>
				<view class="order_box">
					<view class="order_item" v-for="(item, index) in orderData.express_list.filter(it => it.warehouse_id && it.warehouse_id == warehouseId)" :key="index">
						<view class="order_cell">
							<view class="">
								操作人：
							</view>
							<view class="">
								{{item.operator_info.name}}
							</view>
						</view>
						<view class="order_cell">
							<view class="">
								出库物流单号：
							</view>
							<view class="">
								{{item.code}}
							</view>
						</view>
						<view class="order_cell">
							<view class="">
								创建时间：
							</view>
							<view class="">
								{{item.c_time}}
							</view>
						</view>
						<view class="order_cell">
							<view class="">
								物流费用：
							</view>
							<view class="">
								{{item.amount}}
							</view>
						</view>
						<view class="order_cell">
							<view class="">
								物流费用承受方：
							</view>
							<view class="">
								{{item.bear_info}}
							</view>
						</view>
						<view class="order_cell">
							<view class="">
								物流公司：
							</view>
							<view class="">
								{{item.express_name}}
							</view>
						</view>
						<view class="order_cell">
							<view class="">
								司机车牌号：
							</view>
							<view class="">
								{{item.car_number}}
							</view>
						</view>
						<view class="order_cell">
							<view class="">
								司机手机号：
							</view>
							<view class="">
								{{item.driver_phone}}
							</view>
						</view>
						<view class="order_cell">
							<view class="">
								司机名称：
							</view>
							<view class="">
								{{item.driver_name}}
							</view>
						</view>
						<view class="order_cell">
							<view class="">
								相关图片：
							</view>
							<view class="">
								<view class="imgs" @click="handlePreview(item.images_list)">
									<image :src="it" v-for="(it, i) in item.images_list" :key="i"></image>
								</view>
							</view>
						</view>
					</view>
				</view>
			</view>
		</view>
		<view class="btns">
			<!-- <view class="" @click="handlePrint" style="background-color: #5ac725;">
				打印
			</view> -->
			<view class="" @click="handleLogistics">
				物流单
			</view>
			<view class="" @click="handleStorage" v-if="storageData.order_status !== 4 && storageData.order_status !== 6">
				出库
			</view>
		</view>
		<view class="pop" v-show="storageShow">
			<view class="pop_content">
				<view class="title">
					订单编号：{{storageData.order_no}}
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
					<view  :class="[isCommit ? 'active' : '']" @click="handleCommit">
						确定出库
					</view>
				</view>
			</view>
		</view>
		<view class="pop" v-show="expressShow">
			<view class="pop_content">
				<expressVue :expressData="expressData" @close="expressShow = false" @commit="handleCommitExpress"></expressVue>
			</view>
		</view>
	</view>
</template>

<script setup>
	import expressVue from '../component/express.vue';
	import {
		merchantMallOrderDetail,
		mallOrderOutbound,
		mallOrderExpressCreate,
		merchantGoodsWarehouseInfoAggregationByDateView
	} from '@/api/warehouse.js'
	
	const orderId = ref('')
	const orderData = ref({})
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
					order_list: [],
					warehouseId: ''
				})
	const isCommit = ref(false)
	const note = ref('')
	const warehouseId = ref('')
	
	onLoad((options) =>{
		orderId.value = options.id
		warehouseId.value = options.warehouse
		getDetail()
	})
	
	const handleSelectTime = ((id, i, isTrue) =>{
		if(isTrue) {
			uni.$u.toast('该批次库存为0，无法选择');
			return
		}
		let Index = storageData.value.mall_order_goods_outbound_list.findIndex(item => item.goods_id == id)
		storageData.value.mall_order_goods_outbound_list[Index].list[i].isChecked = !storageData.value.mall_order_goods_outbound_list[Index].list[i].isChecked
	})
	
	const handlePrint = (() =>{
		if(!orderData.value.order_id) return
		uni.navigateTo({
			url: `/pages/warehouse/component/cloudPrint?order_id=${orderData.value.order_id}&order_no=` + orderData.value.order_no
		})
	})
	
	const handlePreview = ((arr) =>{
		uni.previewImage({
		    urls: arr
		})
	})
	
	const handleCommitExpress = (() =>{
		expressShow.value = false
		expressData.value.order_list = []
		mallOrderExpressCreate(expressData.value).then(res => {
			uni.$u.toast("填写物流单成功");
			getDetail()
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
	
	const handleLogistics = (() =>{
		expressShow.value = true
		expressData.value.order_id = orderData.value.order_id
		expressData.value.order_list = orderData.value.warehouse_entry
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
			
			getDetail()
		}).catch(err => {
			uni.$u.toast(err.msg);
		}).finally(() =>{
			isCommit.value= false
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
		storageData.value= {}
		fileList3.value= []
		goodsIdList.value= []
	})
	
	const handleStorage = (() =>{
		storageShow.value = true
		let obj = JSON.parse(JSON.stringify(orderData.value))
		let newArr = obj.mall_order_goods_outbound_list.filter(item => item.warehouse == warehouseId.value)
		obj.mall_order_goods_outbound_list = newArr
		
		merchantGoodsWarehouseInfoAggregationByDateView({
			warehouse_id: warehouseId.value,
			goods_id_list: obj.mall_order_goods_outbound_list.map(item => item.goods_id)
		}).then(res => {
			if(res.length > 0){
				obj.mall_order_goods_outbound_list.forEach((item, index) =>{
					item.list = res.find(it => item.goods_id == it.goods_info.id).list
				})
				storageData.value= obj
			}else{
				storageData.value= obj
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
	
	const getDetail = (() =>{
		merchantMallOrderDetail({
			order_id: orderId.value,
			role_template: 7
		}).then(res => {
			orderData.value = res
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
    .box{
    	.content{
			padding: 0rpx 0rpx 100rpx 0rpx;
			width: 100%;
			box-sizing: border-box;
			font-size: 28rpx !important;
			color: #333 !important;
			
			.title {
				padding: 20rpx 20rpx 20rpx 20rpx;
				width: 100%;
				box-sizing: border-box;
				background-color: #fff;
			}
			
			.goods_list {
				padding-bottom: 20rpx;
				width: 100%;
				background-color: #fff;
				box-sizing: border-box;
			
				.item {
					padding: 10rpx 30rpx 10rpx 40rpx;
					display: flex;
					justify-content: space-between;
					align-items: center;
					width: 100%;
					font-size: 28rpx;
					border-top: 1rpx solid #f8f8f8;
					box-sizing: border-box;
			
					.img {
						margin-right: 20rpx;
			
						image {
							width: 120rpx;
							height: 120rpx;
						}
						.package{
							width: 130rpx;
							font-size: 26rpx;
							color: red;
						}
					}
			
					.info {
						display: flex;
						flex-direction: column;
						justify-content: space-between;
						align-items: center;
						flex: 1;
			
						.name {
							margin-bottom: 10rpx;
							width: 100%;
						}
			
						.price {
							display: flex;
							width: 100%;
							font-size: 26rpx;
			
							.left {
								width: 50%;
							}
			
							.right {
								width: 50%;
							}
						}
					}
				}
			}
			
			.cell {
				margin-top: 20rpx;
				background-color: #fff;
				width: 100%;
				font-size: 28rpx;
				color: #333;
			
				.item1 {
					padding: 20rpx 30rpx 20rpx 20rpx;
					display: flex;
					justify-content: space-between;
					align-items: center;
					box-sizing: border-box;
					border-bottom: 1rpx solid #f8f8f8;
			
					.text {
						margin: 0rpx 20rpx 0rpx 0rpx;
						flex: 1;
					}
			
					.title1 {
						width: 200rpx;
					}
			
					.icon {
						display: flex;
						align-items: center;
						background-color: #00a0ac;
						color: #fff;
						border-radius: 10rpx;
						font-size: 26rpx;
					}
				}
			}
		
		    .order_list{
				background-color: #fff;
				font-size: 28rpx;
				.title{
					margin-top: 20rpx;
					border-bottom: 1rpx solid #f8f8f8;
				}
				.order_box{
					padding: 0rpx 20rpx 20rpx;
					.order_item{
						padding: 15rpx;
						margin-top: 20rpx;
						background-color: #f8f8f8;
						.order_cell{
							display: flex;
							view:nth-child(2){
								flex: 1;
							}
							.goods{
								margin-top: 10rpx;
								display: flex;
								align-items: center;
								.info{
									margin-left: 15rpx;
								}
								image{
									width: 80rpx;
									height: 80rpx;
								}
							}
							.imgs{
								margin-top: 10rpx;
								display: flex;
								flex-wrap: wrap;
								image{
									margin-right: 10rpx;
									margin-bottom: 10rpx;
									width: 100rpx;
									height: 100rpx;
								}
							}
						}
					}
				}
			}
		}
		
		.btns{
			padding: 0rpx 20rpx;
			position: fixed;
			left: 0;
			bottom: 0;
			display: flex;
			align-items: center;
			justify-content: flex-end;
			
			width: 100%;
			height: 100rpx;
			background-color: #fff;
			border-top: 1rpx solid #f8f8f8;
			view {
				margin-left: 20rpx;
				padding: 15rpx 30rpx;
				font-size: 26rpx;
				color: #484848;
				border-radius: 5rpx;
				background-color: #2e97de;
				color: #fff;
			}
			view:nth-child(2){
				background-color: #fca61d;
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
