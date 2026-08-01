<template>
	<view class="box">
		<bc-title title="调拨单详情" :showBack="true"></bc-title>
		<view class="content">
			<view class="title">
				商品列表
			</view>
			<view class="goods_list">
				<view class="item" v-for="(item, index) in orderData.goods_list" :key="index">
					<view class="img">
						<bc-image :src="item.goods_snap.goods_image" width="120" height="120" radius="10"></bc-image>
					</view>
					<view class="info">
						<view class="name">
							{{item.goods_snap.goods_name}}
						</view>
						<view class="price">
							<view class="left">
								<view class="">
									数量: {{item.goods_count}}
								</view>
							</view>
						</view>
					</view>
					<view class="icon">
					</view>
				</view>
			</view>
			
			<view class="cell">
				<view class="item1">
					<view class="title1">
						从&emsp;仓&emsp;库:
					</view>
					<view class="text">
						{{orderData.entry_warehouse_name}}
					</view>
					<view class="icon">
					</view>
				</view>
				<view class="item1">
					<view class="title1">
						调拨到仓库:
					</view>
					<view class="text">
						{{orderData.outbound_warehouse_name}}
					</view>
					<view class="icon">
					</view>
				</view>
				<view class="item1">
					<view class="title1">
						申请时间:
					</view>
					<view class="text">
						{{orderData.c_time}}
					</view>
					<view class="icon">
					</view>
				</view>
				<view class="item1">
					<view class="title1">
						申请状态:
					</view>
					<view class="text">
						{{orderData.entry_status_info}}
					</view>
					<view class="icon">
					</view>
				</view>
				
				<view class="item1">
					<view class="title1">
						调拨状态:
					</view>
					<view class="text">
						{{orderData.outbound_status_info}}
					</view>
					<view class="icon">
					</view>
				</view>
				<view class="item1">
					<view class="title1">
						备注:
					</view>
					<view class="text">
						{{orderData.note}}
					</view>
					<view class="icon">
					</view>
				</view>
			</view>
		
		    <view class="order_list" v-if="orderData.warehouse_entry && orderData.warehouse_entry.length > 0">
				<view class="title">
					入库/出库单
				</view>
		    	<view class="order_box">
		    		<view class="order_item" v-for="(item, index) in orderData.warehouse_entry" :key="index">
		    			<view class="order_cell">
		    				<view class="">
		    					{{item.document_type === 1 ? '入库' : '出库'}}单号：
		    				</view>
							<view class="">
								{{item.code}}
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
								{{item.document_type === 1 ? '入库' : '出库'}}商品：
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
									<bc-image :src="it" v-for="(it, i) in item.images_list" :key="i" width="100" height="100" radius="10"></bc-image>
								</view>
							</view>
						</view>
		    		</view>
		    	</view>
		    </view>
			
			<view class="order_list" v-if="orderData.express_list && orderData.express_list.length > 0">
				<view class="title">
					入库/出库物流单
				</view>
				<view class="order_box">
					<view class="order_item" v-for="(item, index) in orderData.express_list" :key="index">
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
								{{item.express_type === 1 ? '入库' : '出库'}}物流单号：
							</view>
							<view class="">
								{{item.code}}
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
									<bc-image :src="it" v-for="(it, i) in item.images_list" :key="i" width="100" height="100" radius="10"></bc-image>
								</view>
							</view>
						</view>
					</view>
				</view>
			</view>
		</view>
		<view class="btns">
			<view style="background-color: #f56c6c;" @click.stop="handleDel" v-if="orderData.entry_status === 0 && orderData.outbound_status === 0">
				删除
			</view>
			<view style="background-color: #e6a23c;" @click.stop="handleEdit" v-if="orderData.entry_status === 0 && orderData.outbound_status === 0">
				编辑
			</view>
			<view class="" @click="handleLogistics">
				物流单
			</view>
			<view class="" @click="handleStorage(1)" v-if="orderData.entry_status !== 2 && orderData.status === 1">
				入库
			</view>
			<view class="" @click="handleStorage(2)" v-if="orderData.outbound_status !== 2 && orderData.status === 1">
				出库
			</view>
		</view>
		<view class="pop" v-show="storageShow">
			<view class="pop_content">
				<view class="title">
					订单商品：
				</view>
				<view class="goods" v-if="storageData">
					<checkbox-group @change="checkboxChange">
						<view class="goods_item" v-for="(item, index) in storageData.goods_list" :key="item.goods_snap.goods_id">
							<view class="cell_item_top">
								<view class="img">
									<bc-image :src="item.goods_snap.goods_image" width="120" height="120" radius="10"></bc-image>
								</view>
								<view class="info">
									<view class="name bc-line-2">
										{{item.goods_snap.goods_name}}
									</view>
									<view class="num">
										<u-number-box inputWidth="120rpx" integer v-model="item.goods_count"></u-number-box>
									</view>
									<view class="time">
										生产批次：
										<view class="" @click="handleAddTime(index)">
											添加生产批次
										</view>
									</view>
								</view>
								<view class="checked">
									<checkbox :disabled="type === 2 && item.outbound_goods_count >= item.count" :name="item.goods_snap.goods_id" :value="item.goods_snap.goods_id">
									</checkbox>
								</view>
							</view>
							<view class="cell_item_bottom" v-if="item.warehouse_info.length > 0">
								<view class="time_item" v-for="(it, i) in item.warehouse_info" :key="i">
									<view class="time_input" @click="handleSelectTime(index, i)">
										<text class="bc-musts">生产日期：</text>
										<input placeholder="请选择生产日期" style="pointer-events: none;" disabled type="text" v-model="it.manufacture_date" />
									</view>
									<view class="time_input">
										<text class="bc-musts">质保期限(月)：</text>
										<input placeholder="请填写质保期限" type="number" v-model="it.warranty"/>
									</view>
									<view class="time_input">
										<text class="bc-musts">商品数量({{item.goods_snap.goods_spec.split('/')[0]}})：</text>
										<input placeholder="请填写商品数量" type="number" v-model="it.count"/>
										<text v-if="it.unshipped_count">(剩余{{it.unshipped_count}}{{item.goods_snap.goods_spec.split('/')[0]}})</text>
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
						取消{{type === 1 ? '入库' : '出库'}}
					</view>
					<view :class="[isCommit ? 'active' : '']" @click="handleCommit">
						确定{{type === 1 ? '入库' : '出库'}}
					</view>
				</view>
			</view>
		</view>
		<view class="pop" v-show="expressShow">
			<view class="pop_content">
				<expressVue :type="1" :expressData="expressData" @close="expressShow = false" @commit="handleCommitExpress"></expressVue>
			</view>
		</view>
		<u-datetime-picker closeOnClickOverlay @cancel="showTime3 = false" @confirm="handleConfirm4" :show="showTime3"
  			v-model="value3" mode="date"></u-datetime-picker>
	</view>
</template>

<script setup>
	import { timeSlotChange, getTime } from '@/utils/tools.js'
	import expressVue from '../component/express.vue';
	import {
		merchantWarehouseAllocationDetail,
		merchantWarehouseAllocationOutbound,
		merchantWarehouseAllocationEntry,
		merchantWarehouseAllocationExpressCreate,
		merchantWarehouseAllocationUpdate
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
    	express_type: 1,
    	bear: 1,
    	images_list: [],
    	amount: 0,
    	order_list: []
    })
	const type = ref(1)
	const isCommit = ref(false)
	const note = ref('')
	const showTime3 = ref(false)
	const value3 = ref(Date.now())
	const selectIndex = ref('')
	const selectIndex1 = ref('')
	
	onLoad((options) =>{
		orderId.value= options.id
		getDetail()
	})
	
	const handleConfirm4 = ((e) =>{
		storageData.value.goods_list[selectIndex.value].warehouse_info[selectIndex1.value].manufacture_date = getTimes(e.value)
		showTime3.value= false
	})
	
	const handleSelectTime = ((index, i) =>{
		selectIndex.value= index
		selectIndex1.value= i
		showTime3.value= true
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
	
	const editAllot = (() =>{
		getDetail()
	})
	
	const handlePreview = ((arr) =>{
		uni.previewImage({
		    urls: arr
		})
	})
	
	const handleCommitExpress = (() =>{
		expressShow.value= false
		expressData.value.order_list = []
		merchantWarehouseAllocationExpressCreate(expressData.value).then(res => {
			uni.$u.toast("填写物流单成功");
			getDetail()
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
	
	const handleLogistics = (() =>{
		expressShow.value= true
		expressData.value.allocation_id = orderData.value.id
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
			uni.$u.toast('请选择商品');
			return
		}
		const arr1 = storageData.value.goods_list
			.filter(item => goodsIdList.value.includes(item.goods_snap.goods_id))
			.map(item => ({
				goods_id: item.goods_snap.goods_id,
				goods_count: item.goods_count,
				warehouse_info: item.warehouse_info.length > 0 ? item.warehouse_info.map(it => ({
					manufacture_date: it.manufacture_date,
					warranty: it.warranty,
					goods_info_count: it.count
				})) : []
			}));
		let isTrue = validateGoodsData(arr1)
		if(!isTrue.valid){
			uni.$u.toast(isTrue.error);
			return
		}
		
		isCommit.value= true
		uni.showLoading({
			title: '操作中'
		});
		const arr2 = fileList3.value.map(item => item.url)
		if(type.value=== 1){ // 入库
			merchantWarehouseAllocationEntry({
				allocation_id: storageData.value.id,
				goods_list: arr1,
				images_list: arr2,
				note: note.value
			}).then(res => {
				uni.$u.toast("入库成功");
				handleClose()
				getDetail()
			}).catch(err => {
				uni.$u.toast(err.msg);
			}).finally(() =>{
			    isCommit.value= false
			    uni.hideLoading();
		    })
		}else{ // 出库
			merchantWarehouseAllocationOutbound({
				allocation_id: storageData.value.id,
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
		}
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
	
	const checkboxChange = ((item) =>{
		goodsIdList.value= item.detail.value
	})
	
	const handleClose = (() =>{
		note.value= ''
		storageShow.value= false
		storageData.value= {}
		fileList3.value= []
		goodsIdList.value= []
	})
	
	const handleStorage = ((index) =>{
		type.value= index
		storageShow.value= true
		orderData.value.goods_list.forEach(item => item.count = item.goods_count)
		storageData.value= JSON.parse(JSON.stringify(orderData.value))
		if(type.value=== 1){
			storageData.value.goods_list.forEach(item => item.warehouse_info = [])
		}
	})
	
	const handleDel = (() =>{
		uni.showModal({
			title: '提示',
			content: '是否删除该调拨单？',
			success: async res => {
				if (res.confirm) {
					merchantWarehouseAllocationUpdate({
						allocation_id: orderId.value,
						entry_warehouse_id: '',
						outbound_warehouse_id: '',
						status: -1,
						goods_list: []
					}).then(res =>{
						uni.$u.toast("删除成功");
						setTimeout(() => {
							uni.navigateBack({
								delta:1,
								success: () => {
									uni.$emit('editAllot')
								}
							})
						}, 500)
					}).catch(err =>{
						uni.$u.toast(err);
					})
					
				}
			}
		})
	})
	
	const handleEdit = ((id) =>{
		uni.navigateTo({
			url: "/pages/warehouse/allot/editAllot?id=" + orderId.value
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
		merchantWarehouseAllocationDetail({
			allocation_id: orderId.value
		}).then(res => {
			orderData.value= res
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
				font-size: 26rpx;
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
				margin-left: 10rpx;
				padding: 15rpx 30rpx;
				font-size: 26rpx;
				color: #484848;
				border-radius: 5rpx;
				background-color: #2e97de;
				color: #fff;
			}
			view:nth-child(1){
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
		            background-color: #f3f4f6;
		            
		            .goods_item {
		            	border-bottom: 6rpx dashed #fa685d;
		            	.cell_item_top{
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
		            			margin: 0rpx 15rpx;
		            			flex: 1;
		            		
		            			.name {
		            				margin-bottom: 10rpx;
		            			}
		            			.num{
		            				margin-top: 10rpx;
		            				display: flex;
		            				align-items: center;
		            				input{
		            					padding: 5rpx 10rpx;
		            					border-bottom: 1rpx solid #ebecee;
		            					font-size: 26rpx;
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
		            	}
		            	.cell_item_bottom{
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
						background-color: #6fcb28;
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
