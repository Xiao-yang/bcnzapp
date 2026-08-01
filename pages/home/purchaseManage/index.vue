<template>
	<view class='box'>
		<view class="header" :style="{paddingTop: statusBarHeight + 'px'}">
			<view class="info">
				<view class="back" @click="goBack">
					<u-icon name="arrow-left" color="#92959b" size="36rpx"></u-icon>
				</view>
				<view class="btn">
					<view class="btn_item" style="font-size: 16px;">
						进货订单
					</view>
				</view>
				<view class="right"></view>
			</view>
			<view class="tabs">
				<up-tabs :list="tabList" lineWidth="30" lineColor="#f56c6c" 
				    @change="handleChangeTab"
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
			<view class="swiper">
				<scroll-view scroll-y="true" :style="{ 'height': `calc(100vh - ${statusBarHeight}px - 240rpx)`}"
					:scroll-top="scrollTop" 
					@scrolltolower="handleLoad" 
					refresher-background="#f0f3f8">
					<view class="item" v-for="(item,index) in orderData" :key="item.order_id"
						@click="toDetail(item.order_id)">
						<view class="num">
							<text>订单编号：{{item.order_code}}</text>
						</view>
						<view class="name">
							<text>品牌经理：</text>
							<text style="color: #f56c6c;">{{item.brand_manager_info.name}}</text>
						</view>
						<view class="name">
							部门经理审核：{{item.review_status_info}}
						</view>
						<view class="name" v-if="item.review_status === 3">
							<text>拒绝原因：</text>
							<text style="color: #f56c6c;">{{item.review_note}}</text>
						</view>
						<view class="name">
							财务审核：{{item.finance_review_status_info}}
						</view>
						<view class="name" v-if="item.finance_review_status === 3">
							<text>拒绝原因：</text>
							<text style="color: #f56c6c;">{{item.finance_review_note}}</text>
						</view>
						<view class="name">
							老板审核：{{item.boss_review_status_info}}
						</view>
						<view class="name" v-if="item.boss_review_status === 3">
							<text>拒绝原因：</text>
							<text style="color: #f56c6c;">{{item.boss_review_note}}</text>
						</view>
						<view class="name">
							供&ensp;应&ensp;商：{{item.supplier_name}}
						</view>
						<view class="name">
							类&emsp;&emsp;型：{{item.order_type_info}}
						</view>
						<view class="name">
							总&ensp;金&ensp;额：{{item.order_sale_price}}元
						</view>
						<view class="time">
							支付状态：{{item.order_pay_status_info}}
						</view>
						<view class="time">
							订单状态：{{item.status_info}}
						</view>
						<view class="name">
							开单日期：{{item.order_create_time}}
						</view>
						<view class="name">
							物流单号：{{item.order_info}}
						</view>
						<view class="name">
							供应商备注：{{item.supplier_note}}
						</view>
						<view class="name">
							供应商账户信息：{{item.payment_note}}
						</view>
						<view class="btn">
							<view style="background-color: #f59366;border: 1rpx solid #f59366;" @click.stop="handleAddCode(item)">
								添加物流单号
							</view>
							<view v-if="(bossFinance.includes(1) || bossFinance.includes(2) || bossFinance.includes(6)) && item.boss_review_status === 2 && item.order_pay_status !== 2" style="background-color: #38d109;border: 1rpx solid #38d109;" @click.stop="handlePayment1(item)">
								普通付款
							</view>
							<view v-if="(bossFinance.includes(1) || bossFinance.includes(2) || bossFinance.includes(6)) && item.boss_review_status === 2 && item.order_pay_status !== 2" style="background-color: #08ce72;border: 1rpx solid #08ce72;" @click.stop="handlePayment2(item)">
								网商付款
							</view>
							<!-- <view v-if="item.boss_review_status === 2 && item.order_goods_status !== 3" style="background-color: #c2bd28;border: 1rpx solid #c2bd28;" @click.stop="handleEntry(item)">
								入库
							</view> -->
							<view v-if="item.order_pay_status === 1 && item.order_goods_status === 1" style="background-color: #f56c6c;border: 1rpx solid #f56c6c;" @click.stop="handleCancel(item)">
								取消订单
							</view>
							<view v-if="item.order_pay_status !== 2" style="background-color: #0e9df5;border: 1rpx solid #0e9df5;" @click.stop="handleEdit(item.order_id)">
								编辑订单
							</view>
							<view style="background-color: #2acbd3;border: 1rpx solid #2acbd3;" @click.stop="handleUploadImage(item)">
								相关图片上传
							</view>
							<view v-if="item.boss_review_status === 2 && item.contract_img" style="background-color: #55aaff;border: 1rpx solid #55aaff;" @click.stop="handleLookContract(item.contract_img)">
								下载采购合同
							</view>
							<view v-if="item.boss_review_status === 2" style="background-color: #c2bd28;border: 1rpx solid #c2bd28;" @click.stop="handleGenerateContract(item)">
								{{item.contract_img ? '重新生成采购合同' : '生成采购合同'}}
							</view>
						</view>
					</view>
					<bc-loadmore :status="loadStatus" iconColor="#f56c6c" bgColor="#f3f4f6"></bc-loadmore>
				</scroll-view>
			</view>
		</view>
	    <view class="btns">
	    	<view class="" @click="handleAdd">
	    		我要进货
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
					<view>订单&emsp;单号：</view>
					<input style="background-color: #f8f8f8;" disabled v-model="orderCode" />
				</view>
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
						订单单号：{{orderCode}}
					</view>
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
	import { throttle, debounce } from "@/utils/tools.js"
	import { loginStore } from '@/store/login.js'
	const loginInfo = loginStore()
	const {
		isLogin,
		userInfo
	} = storeToRefs(loginInfo)
	
	import { 
		purchaseOrderList
	} from "@/api/order.js"
	import {
		purchaseOrderUpdate,
		purchaseOrderUpdateOrderInfo,
		purchaseOrderImagesUpload,
		merchantPaymentMethodList,
		merchantAccountManagementList,
		payOrderCreate,
		wsMerchantOrderPayUrlView,
		orderPayByWs,
		purchaseOrderGenerateContract
	} from "@/api/home.js"
	
	const statusBarHeight = ref(0)
	const scrollTop = ref(0)
	const activeTab = ref(0)
	const loadStatus = ref('loading')
	const orderData = ref([])
	const tabList = ref([{
		key: 1,
		name: '全部',
	}, {
		key: 2,
		name: '未付款',
	}, {
		key: 3,
		name: '未入库'
	}])
	const params = reactive({
        keyword: "",
        status: "1",
        boss_review_status: 0,
		finance_review_status: 0,
        page: 1,
        size: 20,
        company_id: "",
        start_date: "",
        end_date: "",
        desc: "123",
        order_by: "",
        supplier_id: "",
        role_template: 7
    })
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
	const orderCode = ref('')
	const uqrcodes = ref()
	const qrUrl = ref('')
	const Timer = ref(null)
	const bossFinance = ref([])

	onLoad((options) => {
		statusBarHeight.value = uni.getSystemInfoSync()['statusBarHeight'];
		params.company_id = userInfo.value.user_company_id
		bossFinance.value = uni.getStorageSync('bossFinance')
		// 如果不是老板财务管理员只能看自己的进货订单
		if(bossFinance.value.includes(1) || bossFinance.value.includes(2) || bossFinance.value.includes(6)){
			params.create_by = 0
		}else{
			params.create_by = userInfo.value.user_id
		}
		getOrder()
		
	})
	onShow(() =>{
		uni.$on('changeSupplierOrder', (data) => {
			handleSearch()
		})
	})
	
	onUnload(() =>{
		uni.$off('changeSupplierOrder');
		clearInterval(Timer.value)
	})
	
	// 返回
	const goBack = (() =>{
		uni.navigateBack()
	})
	
	const handleSearch = (() =>{
		params.page = 1
		orderData.value = []
		getOrder()
	})
	
	// 切换tabs
	const handleChangeTab = debounce((e) =>{
		activeTab.value = e.key
		orderData.value = []
		params.page = 1
		params.status = activeTab.value
		getOrder()
	},300)
	
	const toDetail = ((id) =>{
		uni.navigateTo({
			url: `/pages/home/purchaseManage/purchaseDetail?id=${id}`
		})
	})
	
	const handleAdd = (() =>{
		uni.navigateTo({
			url: "/pages/home/purchaseManage/addPurchase"
		})
	})
	
    const handleGenerateContract = ((item) => {
		uni.showLoading({
			title: '正在生成...',
			mask: true
		})
		purchaseOrderGenerateContract({
			order_id: item.order_id
		}).then((res) => {
			console.log(res);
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
	
	const handleAddCode = ((item) =>{
		addCode.value.order_id = item.order_id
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
		purchaseOrderUpdateOrderInfo(addCode.value).then((res) => {
			uni.$u.toast('物流单号填写成功');
		    isShowCode.value = false
		    addCode.value.order_info = ''
		    handleSearch()
		}).catch(err => {
		    uni.$u.toast(err.msg);
		}).finally(() =>{
			uni.hideLoading()
		})
	})
	
	const handlePayment1 = ((item) =>{
		if(bossFinance.value.includes(1) || bossFinance.value.includes(2) || bossFinance.value.includes(6)){
			orderCode.value = item.order_code
			diaInfo.value.order_id = item.order_id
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
		payOrderCreate(diaInfo.value).then((res) => {
			uni.$u.toast('付款成功');
			isShowPay1.value = false
			handleSearch()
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
			orderCode.value = item.order_code
			wsMerchantOrderPayUrlView({
				order_id: item.order_id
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
				    updatePayData(item.order_id)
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
					item.status = 0
					purchaseOrderUpdate(item).then(res => {
						uni.$u.toast('取消成功');
						handleSearch()
					}).catch(err => {
						uni.$u.toast(err.msg);
					})
				}
			}
		});
	})
	
	const handleEdit = ((id) =>{
		uni.navigateTo({
			url: "/pages/home/purchaseManage/addPurchase?id=" + id
		})
	})
	
	const handleUploadImage = ((item) =>{
		uploadImage.value.order_id = item.order_id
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
		purchaseOrderImagesUpload(uploadImage.value).then((res) => {
			uni.$u.toast('上传相关图片成功');
		    isShowImg.value = false
		    uploadImage.value.order_image_list = []
		    handleSearch()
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
	
	const getOrder = (() =>{
		loadStatus.value = 'loading'
		purchaseOrderList(params).then((res) => {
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
			padding-bottom: 100rpx;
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
						flex-wrap: wrap;
						justify-content: flex-end;
						width: 100%;
						view{
							margin-top: 10rpx;
							margin-left: 20rpx;
							padding: 8rpx 30rpx;
							font-size: 26rpx;
							color: #484848;
							border-radius: 5rpx;
							border: 1px solid $theme-color;
							background-color: $theme-color;
							color: #fff;
						}
					}
				}
			}
		}
	
		.btns{
			padding: 0rpx 40rpx;
			display: flex;
			align-items: center;
			justify-content: center;
			position: fixed;
			left: 0;
			bottom: 0;
			width: 100%;
			height: 110rpx;
			background-color: #fff;
			border-top: 1rpx solid #f3f4f6;
			z-index: 9;
			view{
				display: flex;
				align-items: center;
				justify-content: center;
				height: 75rpx;
				width: 100%;
				background-color: #f56c6c;
				color: #fff;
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
			width: 100vw;
			.cell{
				padding: 5rpx 0rpx;
				display: flex;
				align-items: center;
				width: 100%;
				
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