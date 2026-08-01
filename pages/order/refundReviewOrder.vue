<template>
	<view class='box'>
		<view class="header" :style="{paddingTop: statusBarHeight + 'px'}">
			<view class="info">
				<view class="back" @click="goBack">
					<u-icon name="arrow-left" color="#92959b" size="36rpx"></u-icon>
				</view>
				<view class="btn">
					<view class="btn_item" style="font-size: 16px;">
						退款订单审核列表
					</view>
				</view>
				<view class="right"></view>
			</view>
			<view class="tabs">
				<up-tabs :list="tabList" lineWidth="30" lineColor="#f56c6c" 
				    @change="handleChangeTab"
				    :current="activeTab"
				    :activeStyle="{
				        color: '#303133',
				        fontWeight: 'bold',
						fontSize: '30rpx'
				    }" :inactiveStyle="{
				        color: '#606266',
						fontSize: '30rpx'
				    }" itemStyle="padding-left: 15px; padding-right: 15px; height: 34px;">
				</up-tabs>
			</view>
			<view class="search">
				<up-search shape="square" placeholder="订单号/客户名称" v-model="params.keyword" @custom="handleSearch" @search="handleSearch"></up-search>
			</view>
		</view>
		<!-- 占位 -->
		<view :style="{width: '100%',height: `calc(240rpx + ${statusBarHeight+'px'})`}"></view>
		<view class="content">
			<view class="swiper" :style="{ 'height': `calc(100vh - ${statusBarHeight}px - 240rpx)`}">
				<scroll-view scroll-y="true" :style="{ 'height': `calc(100vh - ${statusBarHeight}px - 240rpx)`}"
					:scroll-top="scrollTop" 
					@scrolltolower="handleLoad" 
					refresher-background="#f0f3f8">
					<view class="item" v-for="(item,index) in orderData" :key="item.order"
						@click="toDetail(item.order)">
						<view class="num">
							<text>退款编号：{{item.refund_order}}</text>
						</view>
						<view class="name">
							订单金额：{{item.order_price}}元
						</view>
						<view class="name">
							退款金额：{{item.refund_amount}}元
						</view>
						<view class="name">
							退款类型：{{item.refund_type_info}}
						</view>
						<view class="name">
							退款备注：{{item.refund_note}}
						</view>
						<view class="name">
							退款原因：{{item.refund_reason}}
						</view>
						<view class="name">
							收货人姓名：{{item.buyer_name}}
						</view>
						<view class="name">
							收货人电话：{{item.buyer_phone}}
						</view>
						<view class="name">
							收货人地址：{{item.buyer_province}}
						</view>
						<view class="name">
							客户姓名：{{item.customer_name}}
						</view>
						<view class="name">
							客户电话：{{item.customer_phone}}
						</view>
						<view class="name">
							员工姓名：{{item.employee_name}}
						</view>
						<view class="name">
							员工电话：{{item.employee_phone}}
						</view>
						<view class="name">
							退款状态：{{item.refund_status_info}}
						</view>
						<view class="name">
							退款时间：{{item.refund_time}}
						</view>
						<view class="name">
							申请退款人：{{item.apply_info.user}}
						</view>
						<view class="name" style="display: flex;">
							<text>退款商品：</text>
							<view class="" v-if="item.order_goods_list.length > 0">
								<view class="" v-for="it in item.order_goods_list" :key="it.goods_id">
									{{it.goods_name}}
								</view>
							</view>
						</view>
						
						<view class="btn">
							<view class="" @click.stop="handleCall(item.buyer_phone)">
								联系客户
							</view>
							<view style="background-color: #e6a23c;" @click.stop="handleAccept(item)" v-if="item.refund_status == 0 && item.employee_status != -1">
								同意
							</view>
							<view style="background-color: #f56c6c;" @click.stop="handleReject(item)" v-if="item.refund_status == 0 && item.employee_status != -1">
								拒绝
							</view>
						</view>
					</view>
					<bc-loadmore :status="loadStatus" iconColor="#f56c6c" bgColor="#f3f4f6"></bc-loadmore>
				</scroll-view>
			</view>
		</view>
		<view class="pop" v-show="showPartModel">
			<view class="pop_content">
				<view class="title">
					审核退款申请
				</view>
				<view style="max-height: 60vh;overflow-y: scroll;">
				    <view class="cell">
				    	<text>已退金额(元)：</text>
				    	<input style="background-color: #f0f0f0;" border="bottom" disabled type="number" v-model="partParams.order_refund_amount"></input>
				    </view>
				    <view class="cell">
				    	<text>退款金额(元)：</text>
				    	<input style="background-color: #f0f0f0;" border="bottom" disabled type="number" :value="Number(Number(partParams.card_used_principal) + Number(partParams.card_used_bonus) + Number(partParams.pay_amount)).toFixed(2)"></input>
				    </view>
				    <view class="cell">
				    	<text>储值卡金额(元)：</text>
				    	<input style="background-color: #f0f0f0;" border="bottom" disabled type="number" :value="Number(Number(partParams.card_used_principal) + Number(partParams.card_used_bonus)).toFixed(2)"></input>
				    </view>
				    <view class="cell">
				    	<text>实付金额(元)：</text>
				    	<input border="bottom" type="number" v-model="partParams.pay_amount"></input>
				    </view>
				    <view class="cell">
				    	<text>储值卡本金(元)：</text>
				    	<input border="bottom" type="number" v-model="partParams.card_used_principal"></input>
				    </view>
				    <view class="cell">
				    	<text>储值卡优惠(元)：</text>
				    	<input border="bottom" type="number" v-model="partParams.card_used_bonus"></input>
				    </view>
				    <view class="cell">
				    	<text>退款备注：</text>
				    	<input border="bottom" type="text" v-model="partParams.refund_note"></input>
				    </view>
				    <view class="title">
				    	订单商品：
				    </view>
				    <view class="goods" v-if="partParams.goods_list">
				    	<checkbox-group @change="checkboxChange">
				    		<view class="goods_item" v-for="(item, index) in partParams.goods_list" :key="item.goods_id">
				    			<view class="img">
				    				<bc-image :src="item.goods_image" width="120" height="120" radius="10"></bc-image>
				    			</view>
				    			<view class="info">
				    				<view class="name bc-line-2">
				    					{{item.goods_name}}
				    				</view>
									<view class="price">
										价格：{{item.total_price}}元
									</view>
									<view class="price">
										规格：{{ item.goods_unit }}{{ item.goods_unit_name }} x {{ item.goods_unit_scale }} {{ item.goods_spec }}
									</view>
				    				<view class="num">
				    					<up-number-box v-model="item.rawCount" :min="1" :max="item.maxCount" inputWidth="120rpx" integer></up-number-box>
				    				</view>
									<view style="display: flex;flex-wrap: wrap;">
									    <view style="margin-right: 10px;display: flex;align-items: center;">
											<span>退款&emsp;金额(元)：</span>
											<input style="flex: 1;" border="bottom" type="number" v-model="item.refund_amount"></input>
										</view>
									    <view style="margin-right: 10px;display: flex;align-items: center;">
											<span>储值卡金额(元)：</span>
											<input style="flex: 1;" border="bottom" type="number" v-model="item.card_amount"></input>
										</view>
									    <view style="margin-right: 10px;display: flex;align-items: center;">
											<span>实付&emsp;金额(元)：</span>
											<input style="flex: 1;" border="bottom" type="number" v-model="item.pay_amount"></input>
										</view>
									    <view style="margin-right: 10px;display: flex;align-items: center;">
											<span>储值卡本金(元)：</span>
											<input style="flex: 1;" border="bottom" type="number" v-model="item.card_used_principal"></input>
										</view>
									    <view style="margin-right: 10px;display: flex;align-items: center;">
											<span>储值卡优惠(元)：</span>
											<input style="flex: 1;" border="bottom" type="number" v-model="item.card_used_bonus"></input>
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
				</view>
				<view class="btn">
					<view class="" @click="handlePartClose">
						取消
					</view>
					<view @click="handlePartCompute">
						计算退款金额
					</view>
					<view @click="handlePartSub">
						确认退款
					</view>
				</view>
			</view>
		</view>
		<bc-permission-tip :show="showTip" title="拨打电话权限申请说明" content="我们将获取系统拨打电话功能,用于与客户电话沟通交流"></bc-permission-tip>
	</view>
</template>

<script setup>
	import { requestAndroidPermission, gotoAppPermissionSetting } from '@/utils/permission.js'
	import { throttle, debounce } from "@/utils/tools.js"
	import { loginStore } from '@/store/login.js'
	const loginInfo = loginStore()
	const {
		isLogin,
		userInfo
	} = storeToRefs(loginInfo)
	
	import { 
		merchantMallRefundApplyList,
		merchantMallRefundApplyReject,
		merchantMallRefundApplyAccept,
		refundApplyCalculate,
		adminMallRefundAccept,
		wsMerchantMallOrderRefund,
		adminMallRefundAcceptV3
	} from "@/api/order.js"
	
	const statusBarHeight = ref(0)
	const showTip = ref(false)
	const scrollTop = ref(0)
	const loadStatus = ref('loading')
	const orderData = ref([])
	const tabList = ref([{
		key: 0,
		name: '全部',
	}, {
		key: 1,
		name: '待处理',
	}, {
		key: 2,
		name: '已处理'
	}, {
		key: 3,
		name: '已拒绝'
	}, {
		key: 4,
		name: '已同意'
	}])
	const activeTab = ref(0)
	const params = reactive({
		desc: "yes",
		order_by: "id",
		page: 1,
		size: 20,
		keyword: "",
		entry_status: "",
		status: 0,
		start_date: "",
		end_date: "",
		export: 0
	})
	const partParams = reactive({
        refund_apply_id: '',
        refund_amount: '',
        pay_amount: '',
        card_amount: '',
        card_used_bonus: '',
        card_used_principal: '',
        order_refund_amount: '',
        refund_note: '',
        goods_list: []
    })
	const showPartModel = ref(false)

	onLoad((options) => {
		statusBarHeight.value = uni.getSystemInfoSync()['statusBarHeight'];
		getOrder()
	})
	
	// 返回
	const goBack = (() =>{
		uni.navigateBack()
	})
	
	// 切换tabs
	const handleChangeTab = debounce((e) =>{
		params.status = e.index
		handleSearch()
	},300)
	
	const handleSearch = (() =>{
		params.page = 1
		orderData.value = []
		getOrder()
	})
	
	const handleAccept = ((item) =>{
		if (item.refund_type === 1 || item.order_obj) {
			uni.showModal({
				title: '退款审核',
				content: `是否同意该订单的退款申请`,
				success: (res) => {
					if (res.confirm) {
						uni.showLoading({
							title: '退款中',
							mask: true
						})
						const obj = {
							refund_apply_id: Number(item.refund_id),
							refund_amount: item.refund_amount,
							refund_note: item.refund_note || ''
						}
						if (item.mall_order_pay_list && item.mall_order_pay_list.pay_type == 7) {
							wsMerchantMallOrderRefund(obj).then((res) => {
								uni.$u.toast('操作成功');
								handleSearch()
							}).catch(err =>{
		                    	uni.$u.toast(err.msg);
		                    }).finally(() =>{
								uni.hideLoading()
							})
						} else if (item.mall_order_pay_list && item.mall_order_pay_list.pay_channal == 3) {
							adminMallRefundAcceptV3(obj).then((res) => {
								uni.$u.toast('操作成功');
								handleSearch()
							}).catch(err =>{
								uni.$u.toast(err.msg);
							}).finally(() =>{
								uni.hideLoading()
							})
                        }  else {
							merchantMallRefundApplyAccept(obj).then((res) => {
								uni.$u.toast('操作成功');
								handleSearch()
							}).catch(err =>{
		                    	uni.$u.toast(err.msg);
		                    }).finally(() =>{
								uni.hideLoading()
							})
						}
					}
				}
			});
		} else {
			showPartModel.value = true
			partParams.refund_apply_id = item.refund_id
			partParams.mall_order_pay_list = item.mall_order_pay_list
			partParams.order_refund_amount = item.order_refund_amount
			partParams.goods_list = item.order_goods_list.map(it => ({
				...it,
				rawCount: it.count * it.goods_unit_scale,
				maxCount: it.count * it.goods_unit_scale,
				refund_amount: 0,
				pay_amount: 0,
				card_amount: 0,
				card_used_bonus: 0,
				card_used_principal: 0,
				isChecked: false
			}))
		}
	})
	
	const handlePartClose = (() =>{
		partParams.refund_apply_id = ''
		partParams.refund_amount = ''
		partParams.pay_amount = ''
		partParams.card_amount = ''
		partParams.card_used_bonus = ''
		partParams.card_used_principal = ''
		partParams.order_refund_amount = ''
		partParams.goods_list = []
		showPartModel.value = false
	})
	
	const handlePartCompute = (() => {
		const idArr = partParams.goods_list.filter(item => item.isChecked)
		if (idArr.length <= 0) {
			uni.$u.toast('请选择要退款的商品');
			return
		}
		
		uni.showLoading({
			title: '操作中...',
			mask: true
		})
		refundApplyCalculate({
			refund_apply_id: Number(partParams.refund_apply_id),
			goods_list: idArr.map(item => {
				return {
					goods_id: item.goods_id,
					goods_count: item.rawCount
				}
			})
		}).then((res) => {
			uni.hideLoading()
			partParams.refund_amount = res.refund_amount
			partParams.pay_amount = res.pay_amount
			partParams.card_amount = res.card_amount
			partParams.card_used_bonus = res.card_used_bonus
			partParams.card_used_principal = res.card_used_principal
			partParams.goods_list.forEach(item => {
				const newData = res.goods_list.find(it => it.goods_id == item.goods_id)
				if (newData) {
					item.refund_amount = newData.refund_amount
					item.pay_amount = newData.pay_amount
					item.card_amount = newData.card_amount
					item.card_used_bonus = newData.card_used_bonus
					item.card_used_principal = newData.card_used_principal
				} else {
					item.refund_amount = 0
					item.pay_amount = 0
					item.card_amount = 0
					item.card_used_bonus = 0
					item.card_used_principal = 0
				}
			})
		}).catch(err =>{
			uni.hideLoading()
			uni.$u.toast(err.msg);
		})
	})
	
	const handlePartSub = (() => {
		partParams.refund_amount = Number(Number(partParams.card_used_principal) + Number(partParams.card_used_bonus) + Number(partParams.pay_amount)).toFixed(2)
		partParams.card_amount = Number(Number(partParams.card_used_principal) + Number(partParams.card_used_bonus)).toFixed(2)
		if (partParams.pay_amount === '') {
			uni.$u.toast('请先计算退款金额');
			return
		}
		// 判断各个金额累积是否相同
		let isTrue = validateRefundAmounts(partParams)
		if (!isTrue.valid) {
			uni.$u.toast(isTrue.error);
		    return
		}
		uni.showModal({
			title: '退款审核',
			content: `是否同意该订单的退款申请`,
			success: (res) => {
				if (res.confirm) {
					uni.showLoading({
						title: '退款中',
						mask: true
					})
					if (partParams.mall_order_pay_list && partParams.mall_order_pay_list.pay_channal == 3) {
						adminMallRefundAcceptV3(partParams).then((res) => {
							uni.$u.toast('操作成功');
							handlePartClose()
							handleSearch()
						}).catch(err =>{
							uni.$u.toast(err.msg);
						}).finally(() =>{
							uni.hideLoading()
						})
					}else{
						adminMallRefundAccept(partParams).then((res) => {
							uni.$u.toast('操作成功');
							handlePartClose()
							handleSearch()
						}).catch(err =>{
							uni.$u.toast(err.msg);
						}).finally(() =>{
							uni.hideLoading()
						})
					}
				}
			}
		});
	})
	
	const validateRefundAmounts = ((data) =>{
		// 提取顶层金额（注意：原数据中部分字段是字符串，需要转为数字）
		const topRefundAmount = parseFloat(data.refund_amount) || 0
		const topCardAmount = parseFloat(data.card_amount) || 0
		const topPayAmount = parseFloat(data.pay_amount) || 0
		const topCardUsedBonus = parseFloat(data.card_used_bonus) || 0
		const topCardUsedPrincipal = parseFloat(data.card_used_principal) || 0
			
		// 累加商品列表中的各项金额
		let sumRefundAmount = 0
		let sumCardAmount = 0
		let sumPayAmount = 0
		let sumCardUsedBonus = 0
		let sumCardUsedPrincipal = 0
			
		if (Array.isArray(data.goods_list)) {
		  data.goods_list.forEach((item, index) => {
		    // 每个商品字段都转为数字累加，处理可能为字符串或数字的情况
		    sumRefundAmount += parseFloat(item.refund_amount) || 0
		    sumCardAmount += parseFloat(item.card_amount) || 0
		    sumPayAmount += parseFloat(item.pay_amount) || 0
		    sumCardUsedBonus += parseFloat(item.card_used_bonus) || 0
		    sumCardUsedPrincipal += parseFloat(item.card_used_principal) || 0
		  })
		} else {
		  return { valid: false, error: '数据格式错误：goods_list 不存在或不是数组' }
		}
		// 逐项比较并收集错误信息
		// if ((topRefundAmount - sumRefundAmount) !== 0) {
		// 	return { valid: false, error: `商品累积的退款金额不相同，请修改` }
		// }
		if ((topCardAmount - sumCardAmount) !== 0) {
			return { valid: false, error: `商品累积的储值卡金额不相同，请修改` }
		}
		if ((topPayAmount - sumPayAmount) !== 0) {
		  return { valid: false, error: `商品累积的实付金额不相同，请修改` }
		}
		if ((topCardUsedPrincipal - sumCardUsedPrincipal) !== 0) {
		  return { valid: false, error: `商品累积的储值卡本金不相同，请修改` }
		}
		if ((topCardUsedBonus - sumCardUsedBonus) !== 0) {
		  return { valid: false, error: `商品累积的储值卡优惠不相同，请修改` }
		}
		return { valid: true }
	})
	
	const handleReject = ((item) =>{
		uni.showModal({
			title: '退款审核',
			content: `是否拒绝该订单的退款申请`,
			success: (res) => {
				if (res.confirm) {
					const obj = {
					    refund_apply_id: Number(item.refund_id),
					    refund_note: item.refund_note || ''
					}
					merchantMallRefundApplyReject(obj).then((res) => {
					    uni.$u.toast('操作成功');
						handleSearch()
					}).catch(err =>{
			        	uni.$u.toast(err.msg);
			        })
				}
			}
		});
	})
	
	const checkboxChange = ((item) =>{
		if(item.detail.value.length > 0){
			const newArr = new Set(item.detail.value);
			partParams.goods_list.forEach(item => {
				item.isChecked = newArr.has(item.goods_id)
			});
		}else{
			partParams.goods_list.forEach(item => item.isChecked = false);
		}
	})
	
	const handleCall = ((e) =>{
		if(!e){
			uni.$u.toast('找不到该客户号码');
			return
		}
		// 判断是否为安卓移动端
		//#ifdef APP-PLUS
		const systemInfo = uni.getSystemInfoSync();
		if(systemInfo.platform === 'android'){
			showTip.value = true
			requestAndroidPermission('phone').then(res =>{
				if(res.data === 1){ //已有权限
					uni.makePhoneCall({
						phoneNumber: e
					})
				}
			}).catch(err =>{
				uni.$u.toast(err.msg);
			}).finally(() =>{
				showTip.value = false
			})
		}else{
			uni.makePhoneCall({
				phoneNumber: e
			})
		}
		//#endif
		
		//#ifdef H5
		uni.makePhoneCall({
			phoneNumber: e
		})
		//#endif
	})
	
	const toDetail = ((id) =>{
		uni.navigateTo({
			url: "/pages/order/orderDetail?id=" + id
		})
	})
	
	const getOrder = (() =>{
		loadStatus.value = 'loading'
		merchantMallRefundApplyList(params).then((res) => {
			if (params.page == 1) {
				orderData.value = res.list
			} else {
				orderData.value = [...orderData.value, ...res.list]
			}
			if (orderData.value.length === 0) {
				loadStatus.value = 'empty';
			} else if (res.list.length < params.size) {
				loadStatus.value = 'nomore';
			} else if (res.count === orderData.value.length) {
				loadStatus.value = 'nomore';
			} else {
				loadStatus.value = 'loadmore';
			}
		}).catch(err =>{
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
			getOrder()
		}, 100);
	})
</script>

<style>
	page{
		background-color: #f3f4f6;
	}
</style>
<style lang='scss' scoped>
	.box {
		font-size: 28rpx;

		.header {
			position: fixed;
			left: 0;
			top: 0;
			width: 100%;
			height: 240rpx;
			background-color: #fff;
			z-index: 9;
		
			.info {
				padding: 15rpx 20rpx;
				display: flex;
				align-items: center;
				justify-content: space-between;
				width: 100%;
				height: 90rpx;
				background-color: #fff;
		
				.back {
					width: 50rpx;
					font-size: 34rpx;
					font-weight: bold;
				}
		
				.right {
					width: 50rpx;
				}
		
				.btn {
					display: flex;
					align-items: center;
					height: 60rpx;
				}
			}
			.tabs{
				height: 70rpx;
				background-color: #fff;
				::v-deep .u-tabs__wrapper__nav__item{
					width: 16.6%;
					height: 70rpx !important;
					font-size: 30rpx !important;
				}
				
				.customer{
					padding: 20rpx;
					display: flex;
					align-items: center;
					flex-wrap: wrap;
					font-size: 28rpx;
					.customer_item{
						padding: 10rpx 20rpx;
					}
				}
			}
			.tabs{
				height: 70rpx;
				background-color: #fff;
				::v-deep .u-tabs__wrapper__nav__item{
					width: 16.6%;
					height: 70rpx !important;
					font-size: 30rpx !important;
				}
			}
			.search{
				padding: 0rpx 30rpx;
				display: flex;
				align-items: center;
				width: 100%;
				height: 80rpx;
				background-color: #fff;
			}
		}
		
		.content{
			.swiper{
				.item{
					margin-top: 15rpx;
					padding: 20rpx 25rpx;
					background-color: #FFFFFF;
					.num {
						font-size: 28rpx;
						display: flex;
						justify-content: space-between;
							
						.list_type {
							color: $theme-color;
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
					.btn{
						margin-top: 20rpx;
						display: flex;
						align-items: center;
						justify-content: flex-end;
						width: 100%;
						view{
							margin-left: 20rpx;
							padding: 10rpx 25rpx;
							font-size: 24rpx;
							color: #484848;
							border-radius: 5rpx;
							background-color: $theme-color;
							color: #fff;
						}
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
					font-size: 32rpx;
	    		}
				
				.cell{
					padding: 0rpx 10rpx;
					display: flex;
					align-items: center;
					text{
						width: 35%;
					}
					
					input{
						margin-bottom: 5rpx;
						padding: 12rpx 10rpx;
						font-size: 28rpx;
						border-bottom: 1rpx solid #dcdfe6;
						flex: 1;
					}
				}
	    
	    		.goods {
	    			padding: 0rpx 10rpx;
	    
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
	    				}
						
						input{
							margin-bottom: 5rpx;
							padding: 12rpx 10rpx;
							font-size: 26rpx;
							border-bottom: 1rpx solid #dcdfe6;
							flex: 1;
						}
	    			}
	    		}
	    
	    		.btn {
	    			margin-top: 10rpx;
	    			display: flex;
	    			align-items: center;
	    			justify-content: space-between;
	    			width: 100%;
	    
	    			view {
						margin: 0rpx 10rpx;
	    				height: 80rpx;
	    				line-height: 80rpx;
	    				text-align: center;
	    				background-color: #00a0ac;
	    				color: #fff;
	    			}
	    
	    			view:nth-child(1) {
						width: 20%;
	    				background-color: #fff;
	    				border: 1rpx solid #dddddd;
	    				color: #666;
	    			}
					
					view:nth-child(2) {
						width: 40%;
					}
					
					view:nth-child(3) {
						width: 40%;
						background-color: #e6a23c;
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