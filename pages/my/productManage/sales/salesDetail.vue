<template>
    <view class='box' style="padding-bottom: 300rpx;">
		<bc-title title="线下销售订单详情"></bc-title>
		<view class="tip" style="margin-bottom: 0rpx;">
			<view class="">
				财务审核状态
			</view>
			<view :style="{color: orderData.finance_review_status == 2 ? '#03db6c' : orderData.finance_review_status == 3 ? 'red' : ''}">
				{{orderData ? orderData.finance_review_status_info : ''}}
			</view>
		</view>
        <view class="tip" style="margin-bottom: 0rpx;">
        	<view class="">
        		老板审核状态
        	</view>
			<view :style="{color: orderData.boss_review_status == 2 ? '#03db6c' : orderData.boss_review_status == 3 ? 'red' : ''}">
				{{orderData ? orderData.boss_review_status_info : ''}}
			</view>
        </view>
		<view class="tip" style="margin-bottom: 0rpx;">
			<view class="">
				订单状态
			</view>
			<view class="">
				{{orderData ? orderData.order_goods_status_info : ''}}
			</view>
		</view>
		<view class="tip">
			<view class="">
				支付状态
			</view>
			<view class="">
				{{orderData ? orderData.order_pay_status_info : ''}}
			</view>
		</view>
		<view class="logistics">
 			<view class="top" v-if="expressData && expressData.length > 1">
 				<view :class="['top_item', expressIndex === index ? 'active' : '']" v-for="(item, index) in expressData.length" :key="item" @click="expressIndex = index">
 					包裹{{index + 1}}
 				</view>
 			</view>
 			<view class="content" v-if="expressData && expressData.length > 0">
 				<view class="content_top">
 					<view class="text">
 						{{expressData[expressIndex].express_name}} {{expressData[expressIndex].code}}
 					</view>
 				</view>
 				<view class="content_steps" v-if="expressData[expressIndex].road.length > 0">
 					<up-steps :current="0" direction="column" dot>
 						<up-steps-item v-if="isShowExpress" :title="item.context" :desc="item.time" v-for="(item, index) in expressData[expressIndex].road" :key="index"></up-steps-item>
 						<up-steps-item v-if="!isShowExpress" :title="expressData[expressIndex].road[0].context" :desc="expressData[expressIndex].road[0].time"></up-steps-item>
 					</up-steps>
 				</view>
 				<view class="content_btn" v-if="expressData[expressIndex].road.length > 0" @click="handleScroll">
 					<text>{{isShowExpress ? '收起' : '查看'}}更多物流明细</text>
 				</view>
 				<view class="no_tip" v-if="expressData[expressIndex].road.length <= 0">
 					<up-icon name="car" size="60rpx" color="#666"></up-icon>
 					<text>暂无物流信息</text>
 				</view>
 			</view>
 			<view class="address">
 				<view class="icon">
 					<up-icon name="map" size="40rpx"></up-icon>
 				</view>
 				<view class="right">
 					<view class="title">
 						送至 {{orderData.buyer_province}}{{orderData.buyer_city}}{{orderData.buyer_district}}{{orderData.buyer_address}}
 					</view>
 					<view class="text">
 						{{orderData.buyer_name}} {{orderData.buyer_phone}}
 					</view>
 				</view>
 			</view>
 		</view>
		<view class="order_info">
			<view class="title">
				<view class="">
					订单信息
				</view>
			</view>
			<view class="goods">
				<view class="shop_name" v-if="orderData">
					{{orderData.seller_company_name}}
				</view>
				<view class="goods_item" v-if="orderData">
					<view class="goods_info" v-for="item in orderData.goods_list" :key="item.goods_id">
						<view class="img">
							<bc-image :src="item.goods_image" width="100rpx" height="100rpx"></bc-image>
						</view>
						<view class="text">
							<view class="name" v-if="item.brand_manager_info.name">
								品牌经理: {{item.brand_manager_info.name}}
							</view>
							<view class="name">
								{{item.goods_name}}
							</view>
							<view class="unit" v-if="item.goods_unit">
								{{item.goods_unit + (item.goods_unit_name && item.goods_unit_name.length > 2 ? item.goods_unit_name.slice(0,item.goods_unit_name.indexOf('/')) : '') + ' x ' + (item.goods_unit_scale + item.goods_spec)}}
							</view>
							<view class="price">
								<view style="color: #fb5b07;">
									￥{{item.goods_price}}
								</view>
								<view class="">
									x{{item.goods_count}}
									{{item.specification_type == 1 ? '件' : (item.goods_spec ? item.goods_spec.split('/')[0] || '瓶' : '瓶')}}
								</view>
							</view>
							<view class="time">
								<u-collapse :value="['2']" v-if="item.batch_list_info && item.batch_list_info.length > 0" :border="false">
								    <u-collapse-item
								        title="生产批次"
								        name="2"
										:border="false"
								    >
								        <view class="time_it" v-for="(it, i) in item.batch_list_info" :key="i">
								        	<view class="">
								        		生产日期：{{it.manufacture_date}} - {{it.expiration_date}}
								        	</view>
											<view class="">
												质保期限：{{it.warranty}} (月)
											</view>
								        </view>
								    </u-collapse-item>
								</u-collapse>
							</view>
						</view>
					</view>
				</view>
			</view>
		    <view class="total" v-if="orderData">
				<view class="item">
					订单金额：<text>￥{{orderData.order_origin_price}}</text>
				</view>
		    </view>
			<view class="other">
				<view class="other_item">
					<view class="other_title">订单编号：</view>
					<view class="other_info">
						<text>{{orderData ? orderData.order_code : ''}}</text>
						<text class="other_tip" @click="handleCopy(orderData.order_code)">复制</text>
					</view>
				</view>
				<view class="other_item">
					<view class="other_title">下单时间：</view>
					<view class="other_info">{{orderData ? orderData.order_create_time : ''}}</view>
				</view>
				<view class="other_item">
					<view class="other_title">相关图片：</view>
					<view class="other_info">
						<view style="display: flex;flex-wrap: wrap;" @click="handlePreview(orderData.order_image_list)">
							<image style="display: block;width: 120rpx;height: 120rpx;margin: 0rpx 10rpx 10rpx 0rpx;" v-for="(it, i) in orderData.order_image_list" :key="i" :src="it"></image>
						</view>
					</view>
				</view>
				
			</view>
		</view>
		<view class="other" style="margin-top: 20rpx;">
			<view class="other_item">
				<view class="other_title">物流单号：</view>
				<view class="other_info">{{orderData ? orderData.order_info : ''}}</view>
			</view>
			<view class="other_item">
				<view class="other_title">商品总金额(元)：</view>
				<view class="other_info">{{orderData ? orderData.order_origin_price : ''}}</view>
			</view>
			<view class="other_item">
				<view class="other_title">其他费用(元)：</view>
				<view class="other_info">{{orderData ? orderData.other_fee : ''}}</view>
			</view>
			<view class="other_item">
				<view class="other_title">其他费用说明：</view>
				<view class="other_info">{{orderData ? orderData.other_fee_note : ''}}</view>
			</view>
			<view class="other_item" v-if="orderData.return_order">
				<view class="other_title">已退款金额(元)：</view>
				<view class="other_info">{{orderData ? orderData.return_order.amount : ''}}</view>
			</view>
			<view class="other_item">
				<view class="other_title">客户名称：</view>
				<view class="other_info">{{orderData ? orderData.customer_info.name : ''}}</view>
			</view>
			<view class="other_item">
				<view class="other_title">客户电话：</view>
				<view class="other_info">{{orderData ? orderData.customer_info.phone : ''}}</view>
			</view>
			<view class="other_item">
				<view class="other_title">客户收货地址：</view>
				<view class="other_info">{{ orderData.buyer_name }}-{{ orderData.buyer_phone }}-{{ orderData.buyer_province }}-{{orderData.buyer_city }}-{{orderData.buyer_area }}-{{orderData.buyer_address }}</view>
			</view>
			<view class="other_item">
				<view class="other_title">客户备注：</view>
				<view class="other_info">{{ orderData.customer_info.note }}</view>
			</view>
			<!-- <view class="other_item">
				<view class="other_title">客户账户信息：</view>
				<view class="other_info">{{ orderData.payment_note }}</view>
			</view> -->
			<view class="other_item" v-if="orderData.create_operator">
				<view class="other_title">操作人：</view>
				<view class="other_info">{{orderData ? orderData.create_operator.name : ''}}</view>
			</view>
			<view class="other_item" v-if="orderData.create_operator">
				<view class="other_title">操作人电话：</view>
				<view class="other_info">{{orderData ? orderData.create_operator.phone : ''}}</view>
			</view>
		</view>
		<view class="order_list" v-if="orderData.warehouse_entry && orderData.warehouse_entry.length > 0">
			<view class="title">
				出库单
			</view>
			<view class="order_box">
				<view class="order_item" v-for="(item, index) in orderData.warehouse_entry" :key="index">
					<view class="order_cell">
						<view class="">
							出库单号：
						</view>
						<view class="">
							{{item.code}}
						</view>
					</view>
					<view class="order_cell">
						<view class="">
							出库时间：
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
							出库商品：
						</view>
						<view class="">
							<view class="goods" v-for="it in item.goods_list" :key="it.id">
								<bc-image :src="it.goods_snap.goods_image" width="120" height="120"></bc-image>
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
								<image style="display: block;width: 120rpx;height: 120rpx;margin: 0rpx 10rpx 10rpx 0rpx;" v-for="(it, i) in item.images_list" :key="i" :src="it"></image>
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
								<image style="display: block;width: 120rpx;height: 120rpx;margin: 0rpx 10rpx 10rpx 0rpx;" v-for="(it, i) in item.images_list" :key="i" :src="it"></image>
							</view>
						</view>
					</view>
				</view>
			</view>
		</view>
		<view class="order_list" v-if="orderData.order_pay_list && orderData.order_pay_list.length > 0">
			<view class="title">
				支付凭证
			</view>
			<view class="order_box">
				<view class="order_item" v-for="(item, index) in orderData.order_pay_list" :key="index">
					<view class="order_cell">
						<view class="">
							支付方式：
						</view>
						<view class="">
							{{item.payment_method_info.title}}
						</view>
					</view>
					<view class="order_cell">
						<view class="">
							支付账户：
						</view>
						<view class="">
							<view>开户名称：{{ item.account_management_info.account_name }}</view>
							<view>账号名称：{{ item.account_management_info.bank_name }}</view>
							<view>银行账号：{{ item.account_management_info.bank_code }}</view>
							<view>开户行：{{ item.account_management_info.bank }}</view>
						</view>
					</view>
					<view class="order_cell">
						<view class="">
							支付状态：
						</view>
						<view class="">
							{{item.pay_status_info}}
						</view>
					</view>
					<view class="order_cell">
						<view class="">
							支付时间：
						</view>
						<view class="">
							{{item.pay_time}}
						</view>
					</view>
					<view class="order_cell">
						<view class="">
							支付凭证：
						</view>
						<view class="">
							<view class="imgs" @click="handlePreview(item.images_list)">
								<image style="display: block;width: 120rpx;height: 120rpx;margin: 0rpx 10rpx 10rpx 0rpx;" v-for="(it, i) in item.images_list" :key="i" :src="it"></image>
							</view>
						</view>
					</view>
				</view>
			</view>
		</view>
		<view class="footer">
			<view class="btn">
				<view style="background-color: #f59366;border: 1rpx solid #f59366;" @click.stop="handleAddCode(orderData)">
					添加物流单号
				</view>
				<view v-if="orderData.boss_review_status === 2 && orderData.order_pay_status !== 2" style="background-color: #38d109;border: 1rpx solid #38d109;" @click.stop="handlePayment1(orderData)">
					普通付款
				</view>
				<!-- <view v-if="orderData.boss_review_status === 2 && orderData.order_pay_status !== 2" style="background-color: #08ce72;border: 1rpx solid #08ce72;" @click.stop="handlePayment2(orderData)">
					网商付款
				</view> -->
				<!-- <view v-if="orderData.boss_review_status === 2 && orderData.order_goods_status !== 3" style="background-color: #c2bd28;border: 1rpx solid #c2bd28;" @click.stop="handleEntry(orderData)">
					出库
				</view> -->
				<view v-if="orderData.order_pay_status === 1 && orderData.order_goods_status === 1" style="background-color: #f56c6c;border: 1rpx solid #f56c6c;" @click.stop="handleCancel(orderData)">
					取消订单
				</view>
				<view v-if="orderData.order_pay_status !== 2" style="background-color: #0e9df5;border: 1rpx solid #0e9df5;" @click.stop="handleEdit(orderData.id)">
					编辑订单
				</view>
				<view style="background-color: #2acbd3;border: 1rpx solid #2acbd3;" @click.stop="handleUploadImage(orderData)">
					相关图片上传
				</view>
				<!-- <view v-if="orderData.boss_review_status === 2 && orderData.contract_img" style="background-color: #55aaff;border: 1rpx solid #55aaff;" @click.stop="handleLookContract(orderData.contract_img)">
 					下载采购合同
 				</view>
 				<view v-if="orderData.boss_review_status === 2" style="background-color: #c2bd28;border: 1rpx solid #c2bd28;" @click.stop="handleGenerateContract(orderData)">
 					{{orderData.contract_img ? '重新生成采购合同' : '生成采购合同'}}
 				</view> -->
			</view>
		</view>
		<up-popup :show="isShowCode" mode="center" @close="isShowCode = false">
			<view class="pop">
				<view class="nick_name">
					<view class="input">
						<textarea autoHeight type="text" placeholder="请填写物流单号" v-model="addCode.order_info" />
					</view>
					<view class="btn" @click="handleAddCodeCommit">
						确定
					</view>
				</view>
			</view>
		</up-popup>
		<up-popup :show="isShowImg" mode="center" @close="isShowImg = false">
			<view class="pop">
				<view class="nick_name">
					<view class="input">
						<bc-upload-image :multiple="true" :maxCount="9" :imgList="fileList3" @success="uploadSuccess" @delete="uploadDelete"></bc-upload-image>
					</view>
					<view class="btn" @click="handleUploadImageCommit">
						确定
					</view>
				</view>
			</view>
		</up-popup>
		<up-popup :show="isShowPay1" mode="bottom" @close="isShowPay1 = false">
 			<view class="pops">
 				<view class="cell">
 					<view>结算&emsp;方式：</view>
 					<uni-data-select v-model="diaInfo.payment_method" :localdata="paymentMethodData"></uni-data-select>
 				</view>
 				<view class="cell">
 					<view>结算&emsp;账户：</view>
 					<uni-data-select v-model="diaInfo.account_management" :localdata="accountManagementData"></uni-data-select>
 				</view>
 				<view class="cell">
 					<view>开单总金额：</view>
 					<input style="background-color: #f8f8f8;" type="number" disabled v-model="diaInfo.sale_price" />（元）
 				</view>
 				<view class="cell">
 					<view>已支付金额：</view>
 					<input style="background-color: #f8f8f8;" type="number" disabled v-model="diaInfo.paid_amount" />（元）
 				</view>
 				<view class="cell">
 					<view>已退&emsp;金额：</view>
 					<input style="background-color: #f8f8f8;" type="number" disabled v-model="diaInfo.retuen_amount" />（元）
 				</view>
 				<view class="cell">
 					<view>待付款金额：</view>
 					<input style="background-color: #f8f8f8;" type="number" disabled v-model="diaInfo.origin_pay_price" />（元）
 				</view>
 				<view class="cell">
 					<view>付款&emsp;金额：</view>
 					<input type="number" v-model="diaInfo.pay_price" />（元）
 				</view>
 				<view class="cell">
 					<view>备&emsp;&emsp;&emsp;注：</view>
 					<input type="text" v-model="diaInfo.pay_note" />
 				</view>
 				<view class="cell">
 					<view>结算&emsp;单据：</view>
					<view style="flex: 1;">
						<bc-upload-image :multiple="true" :maxCount="3" :imgList="diaInfo.images_list" @success="uploadSuccessPay" @delete="uploadDeletePay"></bc-upload-image>
					</view>
 				</view>
 				<view class="btn" @click="handlePayment1Commit">
 					确定
 				</view>
 			</view>
 		</up-popup>
        <up-popup :show="isShowPay2" mode="center" @close="handlePayment2Close">
        	<view class="pop">
        		<view class="nick_name">
        			<view class="input">
        				付款金额：{{payPrice}} 元
        			</view>
        			<view class="input" style="display: flex;align-items: center;justify-content: center;">
        				<uqrcode ref="uqrcodes" canvas-id="qrcode" :value="qrUrl" :options="{ margin: 10 }"></uqrcode>
        			</view>
        			<view class="btn" @click="handlePayment2Close">
        				取消支付
        			</view>
        		</view>
        	</view>
        </up-popup>
	</view>
</template>

<script setup>
	import {
		offlineOrderDetail,
		offlineOrderCancel,
		offlineOrderUpdateOrderInfo,
		offlineOrderImagesUpload,
		purchaseOrderReview,
		offlineOrderPayCreate
	} from "@/api/order.js"
	import {
		merchantPaymentMethodList,
 		merchantAccountManagementList,
		wsMerchantOrderPayUrlView,
		orderPayByWs,
 		purchaseOrderGenerateContract
	} from "@/api/home.js"
	import {
	 		expressOrderList
	 	} from "@/api/warehouse.js"
	
	import { loginStore } from '@/store/login.js'
	const loginInfo = loginStore()
	const {
		isLogin,
		userInfo
	} = storeToRefs(loginInfo)
	
	const orderId = ref('')
	const orderData = ref()
	const type = ref('')
	const isShowCode = ref(false)
	const addCode = ref({
	    order_id: '',
	    order_info: ''
	})
	const isShowImg = ref(false)
	const fileList3 = ref([])
	const uploadImage = ref({
	    order_id: '',
	    order_image_list: []
	})
	const isShowPay1 = ref(false)
 	const diaInfo = ref({
        order_id: '',
        pay_price: '',
        pay_note: '',
        retuen_amount: '',
        company_id: '',
        payment_method: '',
        account_management: '',
        images_list: [],
 		sale_price: '',
 		origin_pay_price: '',
 		paid_amount: '',
     })
 	const paymentMethodData = ref([])
 	const accountManagementData = ref([])
	const isShowPay2 = ref(false)
	const payPrice = ref('')
	const uqrcodes = ref()
	const qrUrl = ref('')
	const Timer = ref(null)
	const bossFinance = ref([])
	const expressData = ref([])
 	const expressIndex = ref(0)
 	const isShowExpress = ref(false)
	
	onLoad((options) =>{
		orderId.value = options.id
		type.value = options.type
		getOrderDetail()
		
		bossFinance.value = uni.getStorageSync('bossFinance')
	})
	
	onShow(() =>{
		uni.$on('changeCustomerOrder', (data) => {
			getOrderDetail()
		})
	})
	
	onUnload(() =>{
		uni.$off('changeCustomerOrder');
		clearInterval(Timer.value)
	})
	
	const handleGenerateContract = ((item) => {
 		uni.showLoading({
 			title: '正在生成...',
 			mask: true
 		})
 		purchaseOrderGenerateContract({
 			order_id: item.id
 		}).then((res) => {
 			uni.downloadFile({
 				url: res.file_url,
 				success: (res) => {
 					if (res.statusCode === 200) {
 						saveFileToLocal(res.tempFilePath)
 					} else {
 						uni.hideLoading()
 						uni.$u.toast('下载失败');
 					}
 				},
 				fail: (error) => {
 					uni.hideLoading()
 					uni.$u.toast('网络错误');
 				}
 			})
 		}).catch(err => {
 			uni.hideLoading()
 			uni.$u.toast(err.msg);
 		})
 	})
 	
 	const handleLookContract = ((url) =>{
 		uni.showLoading({
 			title: '正在下载...',
 			mask: true
 		})
 		uni.downloadFile({
 			url: url,
 			success: (res) => {
 				if (res.statusCode === 200) {
 					saveFileToLocal(res.tempFilePath)
 				} else {
 					uni.hideLoading()
 					uni.$u.toast('下载失败');
 				}
 			},
 			fail: (error) => {
 				uni.hideLoading()
 				uni.$u.toast('网络错误');
 			}
 		})
 	})
 
 	const saveFileToLocal = ((tempFilePath) => {
 		uni.saveFile({
 			tempFilePath: tempFilePath,
 			success: (res) => {
 				uni.hideLoading()
 				// 获取保存的文件信息
 				const savedFilePath = res.savedFilePath
 				// 提示用户
 				uni.showModal({
 					title: '下载完成',
 					content: '文件已保存到本地，是否现在打开？',
 					success: (modalRes) => {
 						if (modalRes.confirm) {
 							openFile(res.savedFilePath)
 						}
 					}
 				})
 			},
 			fail: (error) => {
 				uni.hideLoading()
 				uni.$u.toast('保存失败');
 			}
 		})
 	})
 
 	const openFile = ((filePath) => {
 		uni.openDocument({
 			filePath: filePath,
 			fileType: 'docx', // 指定文件类型
 			success: () => {
 				console.log('打开文档成功')
 			},
 			fail: (error) => {
 				uni.$u.toast('无法打开文件，请安装第三方文档查看软件，如WPS');
 			}
 		})
 	})
	
	const handleCopy = ((text) =>{
		uni.setClipboardData({
			data: text,
            success: () => {
                uni.$u.toast('已复制单号');
            }
		})
	})
	
	const handlePreview = ((arr) =>{
		uni.previewImage({
		    urls: arr
		})
	})
	
	const handleAddCode = ((item) =>{
		addCode.value.order_id = item.id
		isShowCode.value = true
	})
	
	const handleAddCodeCommit = (() =>{
		if (addCode.value.order_info === '') {
			uni.$u.toast('请填写物流单号');
		    return
		}
		uni.showLoading({
 			title: '操作中',
 			mask: true
 		})
		offlineOrderUpdateOrderInfo(addCode.value).then((res) => {
			uni.$u.toast('物流单号填写成功');
		    isShowCode.value = false
		    addCode.value.order_info = ''
		    getOrderDetail()
		}).catch(err => {
		    uni.$u.toast(err.msg);
		}).finally(() =>{
 			uni.hideLoading()
 		})
	})
	
	const handlePayment1 = ((item) =>{
		if(bossFinance.value.includes(1) || bossFinance.value.includes(2) || bossFinance.value.includes(6)){
			diaInfo.value.order_id = item.id
			diaInfo.value.sale_price = item.order_origin_price // 开单总金额
			diaInfo.value.paid_amount = item.order_pay_price // 已支付金额
			diaInfo.value.retuen_amount = item.return_order.amount // 已退
			diaInfo.value.origin_pay_price = Number((Number(diaInfo.value.sale_price) - Number(diaInfo.value.paid_amount) - Number(item.return_order.amount)).toFixed(2))
			if (Number((Number(diaInfo.value.sale_price) - Number(diaInfo.value.paid_amount) - Number(item.return_order.amount)).toFixed(2)) >= 0) {
			  diaInfo.value.pay_price = Number((Number(diaInfo.value.sale_price) - Number(diaInfo.value.paid_amount) - Number(item.return_order.amount)).toFixed(2))
			} else {
			  diaInfo.value.pay_price = 0
			}
			getMerchantPaymentMethodList()
			getMerchantAccountManagementList()
			diaInfo.value.note = ''
			diaInfo.value.images_list = []
			isShowPay1.value = true
		}else{
			uni.$u.toast('暂无付款权限，请联系管理员开通');
		}
 	})
 	
 	const handlePayment1Commit = (() =>{
 		if(diaInfo.value.payment_method === ''){
 			uni.$u.toast('请选择结算方式');
 			return
 		}
 		if(diaInfo.value.account_management === ''){
 			uni.$u.toast('请选择结算账户');
 			return
 		}
 		if(diaInfo.value.pay_price === ''){
 			uni.$u.toast('请填写付款金额');
 			return
 		}
 		if(diaInfo.value.pay_price < 0){
 			uni.$u.toast('付款金额不能小于0');
 			return
 		}
 		uni.showLoading({
 			title: '操作中',
 			mask: true
 		})
 		diaInfo.value.company_id = userInfo.value.user_company_id
 		let fileList = []
 		fileList = diaInfo.value.images_list.map(item => item.url)
 		diaInfo.value.images_list = fileList
 		offlineOrderPayCreate(diaInfo.value).then((res) => {
 			uni.$u.toast('付款成功');
 			isShowPay1.value = false
 			getOrderDetail()
 		}).catch(err =>{
 			uni.$u.toast(err.msg);
 		}).finally(() =>{
 			uni.hideLoading()
 		})
 	})
 	
 	const uploadSuccessPay = ((item) =>{
 		diaInfo.value.images_list.push({
 			url: item
 		})
 	})
 	
 	const uploadDeletePay = ((item) =>{
 		diaInfo.value.images_list.splice(item.index, 1)
 	})
	
	const handlePayment2 = ((item) =>{
		if(bossFinance.value.includes(1) || bossFinance.value.includes(2) || bossFinance.value.includes(6)){
			payPrice.value = item.order_sale_price
			wsMerchantOrderPayUrlView({
				order_id: item.id
			}).then((res) => {
				isShowPay2.value = true
				qrUrl.value = res.data
				uqrcodes.value.make({
					success: () => {
						console.log('生成成功');
					},
					fail: err => {
						console.log(err)
					}
				})
				Timer.value = setInterval(() => {
				    updatePayData(item.id)
				}, 1500)
			}).catch(err =>{
				uni.$u.toast(err.msg);
			})
		}else{
			uni.$u.toast('暂无付款权限，请联系管理员开通');
		}
	})
	
	const handlePayment2Close = (() =>{
		qrUrl.value = ''
		isShowPay2.value = false
		clearInterval(Timer.value)
	})
	
	const updatePayData = ((id) =>{
		orderPayByWs({
			order_id: id
		}).then((res) => {
			if (res.code === 2) {
			    clearInterval(Timer.value)
				uni.$u.toast(`已完成支付`);
			    isShowPay2.value = false
			}
		}).catch(err =>{
			clearInterval(Timer.value)
			uni.$u.toast(err.msg);
		})
	})
	
	const handleEntry = (() =>{})
	
	const handleCancel = ((item) =>{
		uni.showModal({
			title: '提示',
			content: `确认取消此订单吗？`,
			success: (res) => {
				if (res.confirm) {
					offlineOrderCancel({order_id: item.id}).then(res => {
						uni.$u.toast('取消成功');
						setTimeout(() => {
							uni.navigateBack({
								delta:1,
								success: () => {
									uni.$emit('changeCustomerOrder', 'edit')
								}
							})
						}, 500)
					}).catch(err => {
						uni.$u.toast(err.msg);
					})
				}
			}
		});
	})
	
	const handleEdit = ((id) =>{
		uni.navigateTo({
			url: "/pages/my/productManage/sales/addSales?id=" + id
		})
	})
	
	const handleUploadImage = ((item) =>{
		uploadImage.value.order_id = item.id
		fileList3.value = item.order_image_list.map(item => {
	        return {
	          url: item
	        }
	    })
		isShowImg.value = true
	})
	
	const handleUploadImageCommit = ((item) =>{
		if (fileList3.value.length <= 0) {
			uni.$u.toast('请上传相关图片');
		    return
		}
		uni.showLoading({
 			title: '操作中',
 			mask: true
 		})
		uploadImage.value.order_image_list = fileList3.value.map(item => item.url)
		offlineOrderImagesUpload(uploadImage.value).then((res) => {
			uni.$u.toast('上传相关图片成功');
		    isShowImg.value = false
		    uploadImage.value.order_image_list = []
		    getOrderDetail()
		}).catch(err => {
		    uni.$u.toast(err.msg);
		}).finally(() =>{
 			uni.hideLoading()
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
	
	const getOrderDetail = (() =>{
		offlineOrderDetail({
            order_id: orderId.value,
            role_template: 7
        }).then((res) => {
			orderData.value = res
			handleGetLogistics()
		}).catch(err =>{
			uni.$u.toast(err.msg);
		})
	})
	
	const getMerchantPaymentMethodList = (() =>{
 		merchantPaymentMethodList({
 	        company_id: userInfo.value.user_company_id,
 	        desc: 'yes',
 	        order_by: 'id',
 	        page: 1,
 	        size: 10000,
 	        key_word: ''
 	    }).then((res) => {
 			if (res.list.length > 0) {
 			  paymentMethodData.value = res.list.map(item => {
 			  	return{
 			  		text: item.title,
 			  		value: item.id
 			  	}
 			  })
 			  diaInfo.value.payment_method = paymentMethodData.value[0].value
 			} else {
 			  paymentMethodData.value = []
 			  diaInfo.value.payment_method = ''
 			}
 		}).catch(err => {
 		    uni.$u.toast(err.msg);
 		})
 	})
 	
 	const getMerchantAccountManagementList = (() =>{
 		merchantAccountManagementList({
 		    company_id: userInfo.value.user_company_id,
 		    desc: 'yes',
 		    order_by: 'id',
 		    page: 1,
 		    size: 10000,
 		    key_word: ''
 		}).then((res) => {
 			if (res.list.length > 0) {
 			  accountManagementData.value = res.list.map(item => {
 			  	return{
 			  		text: item.bank_name,
 			  		value: item.id
 			  	}
 			  })
 			  diaInfo.value.account_management = accountManagementData.value[0].value
 			} else {
 			  accountManagementData.value = []
 			  diaInfo.value.account_management = ''
 			}
 		}).catch(err => {
 		    uni.$u.toast(err.msg);
 		})
 	})
	
	const handleGetLogistics = (() =>{
 		expressOrderList({
 			page: 1,
 			size: 100,
 			order_no: "",
 			order_code: "",
 			offline_order_code: orderData.value.order_code,
 		}).then(res => {
 			if(res.list && res.list.length > 0){
 				expressData.value = res.list
 			}else{
 				expressData.value = []
 			}
 		}).catch(err => {
 			uni.$u.toast(err.msg)
 		})
 	})
	
	const handleScroll = (() =>{
		isShowExpress.value = !isShowExpress.value
		if(!isShowExpress.value){
			uni.pageScrollTo({
			  scrollTop: 0,
			  duration: 100  // 动画持续时间，单位ms
			})
		}
	})
</script>

<style>
	page{
		background-color: #f3f4f6;
	}
</style>
<style lang='scss' scoped>
    .box{
		font-size: 28rpx;
		.tip{
			margin-bottom: 20rpx;
			padding: 20rpx;
			display: flex;
			align-items: center;
			justify-content: space-between;
			width: 100%;
			background-color: #fff;
		}
		.logistics{
 			margin-bottom: 15rpx;
 			padding: 20rpx;
 			background-color: #fff;
 			font-size: 28rpx;
 			.top{
 				margin-bottom: 20rpx;
 				padding: 0rpx 0rpx 20rpx 0rpx;
 				display: flex;
 				width: 100%;
 				overflow-x: scroll;
 				border-bottom: 1rpx solid #f7f7f7;
 				.top_item{
 					margin-right: 40rpx;
 					flex-shrink: 0;
 				}
 				.active{
 					color: #6cd12d;
 				}
 			}
 			.content{
 				margin-bottom: 20rpx;
 				border-bottom: 1rpx solid #f7f7f7;
 				.content_top{
 					margin: 0rpx 0rpx 20rpx;
 					display: flex;
 					align-items: center;
 					.icon{
 						image{
 							width: 30rpx;
 							height: 30rpx;
 						}
 					}
 					.text{
 						margin: 0rpx 20rpx 0rpx 10rpx;
 						font-size: 26rpx;
 						color: #666;
 						flex: 1;
 					}
 					.btn{
 						font-size: 27rpx;
 						color: #666;
 						text:nth-child(2){
 							margin: 0rpx 5rpx;
 							font-size: 22rpx;
 						}
 					}
 				}
 				.content_steps{
 					padding: 0rpx 10rpx;
 				}
 				.content_btn{
 					padding: 0rpx 0rpx 10rpx 10rpx;
 					color: #666;
 					text{
 						padding-left: 20px;
 						font-size: 24rpx;
 					}
 				}
 				.no_tip{
 					padding: 50rpx;
 					display: flex;
 					align-items: center;
 					justify-content: center;
 					flex-direction: column;
 					font-size: 26rpx;
 					color: #666;
 				}
 			}
 			.address{
 				display: flex;
 				.icon{
 					margin-right: 15rpx;
 					padding-top: 5rpx;
 				}
 				.right{
 					.title{
 						font-size: 28rpx;
 						color: #333;
 						font-weight: 500;
 					}
 					.text{
 						font-size: 28rpx;
 						color: #666;
 					}
 				}
 			}
 		}
		.order_info{
			width: 100%;
			background-color: #fff;
			.title{
				padding: 20rpx;
				display: flex;
				align-items: center;
				justify-content: space-between;
				border-bottom: 1rpx solid #f3f4f6;
				.title_btn{
					display: flex;
					align-items: center;
					.active{
						transform: rotate(90deg);
						transition: .3s;
					}
					.no_active{
						transform: rotate(0deg);
						transition: .3s;
					}
				}
			}
			.goods{
				padding: 20rpx;
				.shop_name{
					padding-bottom: 10rpx;
				}
				.goods_item{
					background-color: rgba(240, 243, 248, .4);
					border-radius: 10rpx;
					
					.goods_info{
						padding: 20rpx 30rpx 20rpx;
						display: flex;
						.img{
							margin-right: 20rpx;
							image{
								width: 100rpx;
								height: 100rpx;
							}
						}
						.text{
							flex: 1;
							.name{
							}
							.price{
								display: flex;
								align-items: center;
								justify-content: space-between;
								width: 100%;
							}
							.unit{
								margin-bottom: 10rpx;
								display: inline-block;
								padding: 2rpx 10rpx;
								font-size: 26rpx;
								background-color: #f3f4f6;
								color: #666;
							}
							.time{
								padding: 10rpx 0rpx;
								.time_it{
									margin-top: 5rpx;
									padding: 5rpx;
									font-size: 24rpx;
									border: 1rpx dashed #00a0ac;
								}
								::v-deep .u-collapse{
									background-color: #fff;
								}
								::v-deep .u-cell__body{
									padding: 5rpx;
									font-size: 26rpx;
									color: #00a0ac;
								}
								::v-deep .u-collapse-item__content__text{
									padding: 10rpx;
								}
								/* ::v-deep .u-line{
									border-bottom: 1rpx solid #fff !important;
								} */
							}
						}
					}
				}
			}
		    .total{
				padding: 0rpx 30rpx 15rpx;
				border-top: 1rpx solid #f3f4f6;
				.item{
					margin-top: 15rpx;
					font-size: 30rpx;
					text-align: right;
					color: #808388;
					text{
						color: #fb5b07;
						font-weight: bold;
					}
				}
			}
		}
		.other{
			padding: 20rpx;
			color: #666;
			background-color: #fff;
			.other_item{
				padding: 0rpx 10rpx 15rpx 10rpx;
				display: flex;
				.other_title{
				}
				.other_info{
					flex: 1;
					.other_tip{
						margin-left: 10rpx;
						color: #fb5b07;
					}
				}
			}
			.other_btn{
			    display: flex;
				justify-content: flex-end;
				.btns{
					padding: 5rpx 20rpx;
					display: flex;
					align-items: center;
					border: 1rpx solid $theme-color;
					border-radius: 10rpx;
					font-size: 28rpx;
					color: #333;
				}
			}
		}
	    .footer{
			padding: 15rpx 30rpx 0rpx;
			position: fixed;
			bottom: 0;
			left: 0;
			width: 100%;
			background-color: #fff;
			border-top: 1rpx solid #f3f4f6;
			.btn{
				display: flex;
				align-items: center;
				flex-wrap: wrap;
				justify-content: flex-end;
				
				view{
					margin-bottom: 15rpx;
					margin-left: 20rpx;
					padding: 10rpx 30rpx;
					border-radius: 5rpx;
					font-size: 26rpx;
					color: #484848;
					border-radius: 5rpx;
					/* border: 1px solid $theme-color; */
					background-color: $theme-color;
					color: #fff;
				}
			}
		}
		.order_list{
			margin-top: 20rpx;
			padding: 20rpx 20rpx 0rpx;
			background-color: #fff;
			font-size: 28rpx;
			.title{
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
		.pop {
			padding: 60rpx 60rpx 20rpx;
			width: 80vw;
			background-color: #fff;
		
			.btn {
				margin: 70rpx 0rpx 20rpx;
				width: 100%;
				display: flex;
				align-items: center;
		
				.btn_item {
					padding: 10rpx 20rpx;
					display: flex;
					align-items: center;
					justify-content: center;
					width: 50%;
					text-align: center;
		
					text {
						flex: 1;
						font-size: 28rpx;
					}
				}
			}
			.nick_name{
				width: 100%;
				.input{
					width: 100%;
					padding: 0rpx 20rpx;
					textarea{
						width: 100%;
						font-size: 28rpx;
						border-bottom: 1rpx solid #f3f4f6;
					}
				}
				.btn{
					display: flex;
					align-items: center;
					justify-content: center;
					width: 100%;
					height: 70rpx;
					font-size: 28rpx;
					color: #fff;
					background-color: $theme-color;
					border-radius: 10rpx;
				}
				.input_item_code{
					font-size: 28rpx;
					color: $theme-color;
				}
			}
		}
		.pops{
 			padding: 20rpx 40rpx 50rpx;
 			font-size: 28rpx;
 			.cell{
 				padding: 5rpx 0rpx;
 				display: flex;
 				align-items: center;
 				view{
 					
 				}
 				input{
 					flex: 1;
 					height: 65rpx;
 					padding: 0rpx 20rpx;
 					box-sizing: border-box;
 					font-size: 26rpx;
 					border-bottom: 1rpx solid #b7b7b7;
 				}
				::v-deep .uni-select{
					min-height: 30px;
					height: auto !important;
				}
				::v-deep.uni-select__input-box{
					min-height: 30px;
					height: auto !important;
				}
				::v-deep .uni-select__input-text{
					white-space: normal !important;
				}
				::v-deep .uni-select__selector-item{
					padding: 10rpx 20rpx;
					line-height: 20px !important;
					border-bottom: 1rpx solid #f3f4f6;
				}
 			}
 			.btn{
 				width: 100%;
 				height: 80rpx;
 				line-height: 80rpx;
 				text-align: center;
 				background-color: #38d109;
 				color: #fff;
 			}
 		}
	}
</style>