<template>
	<!-- 客户身份 -->
	<view class="box" v-if="loginInfo.identity === 1"> 
		<view class="customer">
			<image src="/static/status/list-null.png" mode=""></image>
			<text>客户身份不支持该功能</text>
		</view>
	</view>
	<!-- 企业身份 -->
    <view class='box' v-else>
        <view class="top" :style="{paddingTop: statusBarHeight + 15 + 'px'}">
			<view class="info">
				<view class="img">
					<bc-image :src="userInfo.user_image"  width="80" height="80" radius="50%" errorImage="/static/icon/avatar.png"></bc-image>
				</view>
				<view class="text">
					<view class="name">
						{{userInfo.user_nickname}}
					</view>
				</view>
				<!-- <view class="btn" @click="handleScan">
					<up-icon name="scan" color="#666" size="55rpx"></up-icon>
				</view> -->
			</view>
        	<view class="chat">
        		<view class="title">
        			<view class="">
        				公司通知
        			</view>
					<view class="next" @click="handleGoNew">
						<text>全部通知</text>
						<u-badge style="margin: 0rpx 10rpx 0rpx 5rpx;" max="99" :value="notifyCount"></u-badge>
						<i class="t-icon t-icon-youbian1"></i>
					</view>
        		</view>
				<view class="content" v-if="notifyList.length > 0 && notifyList[0].message_status !== 2" @click="handleGoNew">
					<up-icon name="bell-fill" color="red" size="35rpx"></up-icon>
					<view class="">{{notifyList[0].title}}</view>
				</view>
				<view class="content" v-else @click="handleGoNew">
					<text>暂无通知</text>
				</view>
        	</view>
        </view>
		<view class="card">
			<view class="card_item">
				<view class="tabs">
					<up-tabs :list="tabList" @change="handleChange" lineWidth="30" lineColor="#f56c6c" :activeStyle="{
					            color: '#303133',
					            fontWeight: 'bold',
								fontSize: '28rpx'
					        }" :inactiveStyle="{
					            color: '#606266',
								fontSize: '28rpx'
					        }" itemStyle="padding-left: 15px; padding-right: 15px; height: 30px;">
					</up-tabs>
				</view>
				<view class="content">
					<view class="item" v-for="item in cardList[current]" :key="item.id" @click="handleCard(item.id)">
						<view class="icon">
							<i :class="['t-icon', item.icon]"></i>
						</view>
						<text>{{item.name}}</text>
					</view>
				</view>
			</view>
		</view>
		<view class="other">
			
		</view>
    </view>
</template>

<script setup>
	import { pageSkipCheck } from '@/utils/tools.js'
	import { userSearch, merchantMyNotifyMessageList } from '@/api/chat.js'
	import { merchantUserCurrentRole } from '@/api/role.js'
	import { chatStore } from '@/store/chat.js'
	import { loginStore } from '@/store/login.js'
	const loginInfo = loginStore()
	const {
		isLogin,
		userInfo,
		identity
	} = storeToRefs(loginInfo)
	const chatInfo = chatStore()
	const statusBarHeight = ref(0)
	const cardList = ref([
		[
			// {id: 2, name: '商品管理', icon: 't-icon-changyonggongneng-shangpinguanli'},
			{id: 9, name: '商品管理', icon: 't-icon-changyonggongneng-shangpinguanli'},
			// {id: 1, name: '商品库', icon: 't-icon-shangpinguanli'},
			{id: 3, name: '客户管理', icon: 't-icon-kehuguanli1'},
			{id: 5, name: '厂商管理', icon: 't-icon-wodekehu'},
			{id: 4, name: '订单商品管理', icon: 't-icon-churukubaobiao'},
			{id: 6, name: '推广转介绍', icon: 't-icon-yuangongguanli'},
			{id: 7, name: '推广员管理', icon: 't-icon-fenxiao_pc-tuiguangyuan'},
			{id: 8, name: '推广分润订单', icon: 't-icon-dingdanjiesuan'},
			{id: 11, name: '缺货商品统计', icon: 't-icon-quehuoshangbao'},
			{id: 13, name: '供应商管理', icon: 't-icon-4'},
			{id: 10, name: '我要进货', icon: 't-icon-huiwushenqing'},
			{id: 14, name: '线下客户', icon: 't-icon-ziyuan'},
			{id: 15, name: '我要销售', icon: 't-icon-yingyongicon_huaban'},
			{id: 12, name: '库存预警', icon: 't-icon-kucunyujing'},
			{id: 16, name: '商品推荐人', icon: 't-icon-shangpinguanli'}
		],
		[
			{id: 1, name: '优惠券管理', icon: 't-icon-youhuiquan1'},
			{id: 2, name: '销售订单', icon: 't-icon-6'},
			{id: 3, name: '退货订单', icon: 't-icon-Quotarongliangshenqing_shenqing_lanbai_morensvg'},
			{id: 4, name: '转介绍', icon: 't-icon-weiwaijiagedan'},
			{id: 5, name: '商户认证审核', icon: 't-icon-dengji'}
		],
		[
			{id: 9, name: '部门经理审核', icon: 't-icon-yejishenhe'},
			{id: 2, name: '进货财务审核', icon: 't-icon-shenhe2'},
			{id: 3, name: '进货老板审核', icon: 't-icon-shenhe'},
			{id: 7, name: '销售财务审核', icon: 't-icon-yishenhe'},
			{id: 8, name: '销售老板审核', icon: 't-icon-daishenhe'},
			{id: 4, name: '进货统计', icon: 't-icon-chanpinxiaoshoutongji'},
			{id: 5, name: '销售统计', icon: 't-icon-xiaoshoutongji'},
			{id: 6, name: '库存统计', icon: 't-icon-kucuntongji'},
			{id: 10, name: '销控表', icon: 't-icon-xiaokongbiao'}
		]
	])
	const tabList = ref([
		{ name: '常用' },
		{ name: '营销' }
	])
	const current = ref(0)
	const notifyList = ref([])
	const notifyCount = ref(0)
	const timer = ref(null)
	const isBossFinance = ref(false)
	const bossFinance = ref([])
	
	onLoad(() => {
		statusBarHeight.value = uni.getSystemInfoSync()['statusBarHeight']
		
		// 判断用户身份，企业身份展示我的店页面
		uni.setTabBarItem({
		    index: 0,
			visible: (identity.value === 1 || identity.value === 2) ? false : true
		})
		uni.setTabBarItem({
		    index: 1,
			visible: identity.value === 2 ? false : true
		})
		uni.setTabBarItem({
		    index: 2,
			visible: identity.value === 2 ? false : true
		})
	})
	
	onShow(() =>{
		if(!isLogin.value){
			uni.redirectTo({
				url: "/pages/login/phoneLogin"
			})
		}else{
			// 设置消息角标
			chatInfo.setTabBadges()
			getCompanyNewInfo()
			getBossInfo()
			
			uni.$on('notifyUpdate', (data) => {
				clearTimeout(timer.value)
				timer.value = setTimeout(() =>{
					getCompanyNewInfo()
				},300)
			})
		}
	})
	
	onUnload(() =>{
		uni.$off('notifyUpdate');
	})
	
	const handleScan = (() =>{
		uni.scanCode({
			onlyFromCamera: true,
			success: (res) => {
				if(!res.result){
					uni.$u.toast("扫码失败，请重试");
					return
				}
				userSearch({
		            desc: "yes",
		            order_by: "id",
		            page: 1,
		            size: 20,
		            keyword: res.result
		        }).then((res) => {
					if(res.list <= 0){
						uni.$u.toast('暂无用户数据');
						return
					}
					if(res.list[0].is_friend){
						let obj = res.list[0]
						uni.navigateTo({
							url:'/pages/chat/friend/friendInfo',//跳转的页面
							success: (res) => {
							    res.eventChannel.emit('friendInfo', {
									data: obj
								})
							}
						})
					}else{
						let obj1 = {
							nick_name: res.list[0].nick_name,
							phone: res.list[0].phone,
							image: res.list[0].company.image,
							user_id: res.list[0].user
						}
						uni.navigateTo({
							url: "/pages/chat/friend/newFriendInfo?info=" + encodeURIComponent(JSON.stringify(obj1))
						})
					}
		        }).catch(err =>{
		        	uni.$u.toast(err.msg);
		        })
			}
		});
	})
	
	const handleChange = ((e) =>{
		current.value = e.index
	})
	
	const handleGoNew = (() =>{
		uni.navigateTo({
			url: "/pages/chat/companyNotice"
		})
	})
	
	const handleCard = ((id) =>{
		if(current.value === 0){
			if(id === 1){
				uni.navigateTo({
					url: "/pages/home/productWarehouse/index"
				})
			}else if(id === 2){
				uni.navigateTo({
					url: "/pages/home/productManage/index"
				})
			}else if(id === 3){
				uni.navigateTo({
					url: "/pages/home/customerManage/index"
				})
			}else if(id === 4){
				uni.navigateTo({
					url: "/pages/home/orderGoodsManage/index"
				})
			}else if(id === 5){
				uni.navigateTo({
					url: "/pages/home/manufacturerManage/index"
				})
			}else if(id === 6){
				uni.navigateTo({
					url: "/pages/home/referralManage/repostList"
				})
			}else if(id === 7){
				uni.navigateTo({
					url: "/pages/home/referralManage/promoterList"
				})
			}else if(id === 8){
				uni.navigateTo({
					url: "/pages/home/referralManage/shareOrderList"
				})
			}else if(id === 9){
				uni.navigateTo({
					url: "/pages/my/productManage/index"
				})
			}else if(id === 10){
				uni.navigateTo({
					url: "/pages/home/purchaseManage/index"
				})
			}else if(id === 11){
				uni.navigateTo({
					url: "/pages/statistics/outOfStockStatistics"
				})
			}else if(id === 12){
				uni.navigateTo({
					url: "/pages/home/purchaseManage/inventoryWarning"
				})
			}else if(id === 13){
				uni.navigateTo({
					url: "/pages/my/productManage/supplierList"
				})
			}else if(id === 14){
				uni.navigateTo({
					url: "/pages/my/productManage/sales/customerList"
				})
			}else if(id === 15){
				uni.navigateTo({
					url: "/pages/my/productManage/sales/index"
				})
			}else if(id === 16){
				uni.navigateTo({
					url: "/pages/home/orderGoodsManage/goodsReferencePerson"
				})
			}
		}else if(current.value === 1){
			if(id === 1){
				uni.navigateTo({
					url: "/pages/home/couponManage/index"
				})
			}else if(id === 2){
				pageSkipCheck('查看订单', 'page', '查看订单', '/pages/order/salesOrder')
			}else if(id === 3){
				pageSkipCheck('查看订单', 'page', '查看订单', '/pages/order/salesReturnOrder')
			}else if(id === 4){
				uni.navigateTo({
					url: "/pages/home/referralManage/index"
				})
			}else if(id === 5){
				if(bossFinance.value.includes(1) || bossFinance.value.includes(2) || bossFinance.value.includes(3) || bossFinance.value.includes(4) || bossFinance.value.includes(6)){
					uni.navigateTo({
						url: "/pages/home/merchantManage/index"
					})
				}else{
					uni.$u.toast('暂无审核权限，请联系管理员开通');
				}
			}
		}else if(current.value === 2){
			if(id === 2){
				if(bossFinance.value.includes(1) || bossFinance.value.includes(6)){
					uni.navigateTo({
						url: "/pages/order/purchaseOrderList?type=finance"
					})
				}else{
					uni.$u.toast('暂无财务审核权限，请联系管理员开通');
				}
			}else if(id === 3){
				if(bossFinance.value.includes(1) || bossFinance.value.includes(2)){
					uni.navigateTo({
						url: "/pages/order/purchaseOrderList?type=boss"
					})
				}else{
					uni.$u.toast('暂无老板审核权限，请联系管理员开通');
				}
			}else if(id === 9){
				if(bossFinance.value.includes(1) || bossFinance.value.includes(3)){
					uni.navigateTo({
						url: "/pages/order/purchaseOrderList?type=manager"
					})
				}else{
					uni.$u.toast('暂无部门经理审核权限，请联系管理员开通');
				}
			}else if(id === 7){
				if(bossFinance.value.includes(1) || bossFinance.value.includes(6)){
					uni.navigateTo({
						url: "/pages/my/productManage/sales/salesOrderList?type=finance"
					})
				}else{
					uni.$u.toast('暂无财务审核权限，请联系管理员开通');
				}
			}else if(id === 8){
				if(bossFinance.value.includes(1) || bossFinance.value.includes(2)){
					uni.navigateTo({
						url: "/pages/my/productManage/sales/salesOrderList?type=boss"
					})
				}else{
					uni.$u.toast('暂无老板审核权限，请联系管理员开通');
				}
			}else if(id === 4 || id === 5){
				if(bossFinance.value.includes(1) || bossFinance.value.includes(2) || bossFinance.value.includes(3) || bossFinance.value.includes(4) || bossFinance.value.includes(6)){
					if(id === 4){
						uni.navigateTo({
							url: "/pages/statistics/purchaseStatistics"
						})
					}else if(id === 5){
						uni.navigateTo({
							url: "/pages/statistics/salesStatistics"
						})
					}
				}else{
					uni.$u.toast(`暂无查看${id === 4 ? '进货统计' : '销售统计'}权限，请联系管理员开通`);
				}
			}else if(id === 6){
				uni.navigateTo({
					url: "/pages/statistics/inventoryStatistics"
				})
			}else if(id === 10){
				if(bossFinance.value.includes(1) || bossFinance.value.includes(2) || bossFinance.value.includes(3) || bossFinance.value.includes(4) || bossFinance.value.includes(6)){
					uni.navigateTo({
						url: "/pages/statistics/orderStatistics"
					})
				}else{
					uni.$u.toast(`暂无查看销控表权限，请联系管理员开通`);
				}
			}
		}
	})
	
	const getCompanyNewInfo = (() =>{
		merchantMyNotifyMessageList({
		    desc: "yes",
		    order_by: "id",
		    page: 1,
		    size: 1,
		    keyword: "",
		    read_status: 1,
		    notify_type: 0,
		    sender: ""
		}).then((res) => {
			notifyList.value = res.list
			notifyCount.value = res.count
		}).catch(err =>{
			uni.$u.toast(err.msg);
		})
	})
	
	const getBossInfo = (() =>{
		let Index = tabList.value.findIndex(item => item.name === '财务')
		merchantUserCurrentRole({
		    user_id: userInfo.value.user_id
		}).then((res) => {
			bossFinance.value = res.current_role.role_template
			uni.setStorageSync('bossFinance', bossFinance.value)
			if(res.current_role && res.current_role.role_template && res.current_role.role_template.length > 0){
				isBossFinance.value = res.current_role.role_template.includes(1) || res.current_role.role_template.includes(2) || res.current_role.role_template.includes(6) || res.current_role.role_template.includes(8)
				
				if(isBossFinance.value){
					if(Index === -1){
						tabList.value.push({ name: '财务' })
					}
				}else{
					if(Index !== -1){
						tabList.value.splice(Index, 1)
					}
				}
			}else{
				if(Index !== -1){
					tabList.value.splice(Index, 1)
				}
			}
		}).catch(err =>{
			bossFinance.value = []
			uni.setStorageSync('bossFinance', [])
			if(Index !== -1){
				tabList.value.splice(Index, 1)
			}
			uni.$u.toast(err.msg);
		})
	})
</script>

<style>
	page {
		background-color: #f0f3f8;
	}
</style>
<style lang='scss' scoped>
    .box{
	    width: 100%;
		.top{
			padding: 30rpx 25rpx 20rpx;
			width: 100%;
			background: linear-gradient(to top right, #e1e9f7, #f3f4f6, #edf0f6, #e3eaf7, #e0e8f6, #e1e9f7, #e4ebf6, #edf1f7);
			.info{
				padding-bottom: 30rpx;
				display: flex;
				align-items: center;
				width: 100%;
				.text{
					margin: 0rpx 20rpx;
					flex: 1;
					.name{
						font-size: 36rpx;
						font-weight: bold;
					}
				}
				.btn{
				}
			}
			.chat{
				padding: 10rpx 20rpx;
				background-color: #fff;
				border-radius: 20rpx 20rpx 20rpx 0rpx;
				.title{
					padding: 5rpx 0rpx;
					display: flex;
					align-items: center;
					justify-content: space-between;
					font-size: 32rpx;
					border-bottom: 1rpx solid #f3f3f3;
					.next{
						display: flex;
						align-items: center;
						font-size: 28rpx;
						i{
							margin-left: 5rpx;
							width: 26rpx;
							height: 26rpx;
						}
					}
				}
				.content{
					padding: 20rpx 10rpx;
					display: flex;
					align-items: center;
					font-size: 30rpx;
					color: #666;
				}
			}
		}
		.card{
			padding: 20rpx 25rpx 5rpx;
			width: 100%;
			.card_item{
				width: 100%;
				background-color: #fff;
				border-radius: 15rpx;
				.tabs{
					padding: 10rpx;
					display: flex;
					align-items: center;
					font-size: 30rpx;
					border-bottom: 1rpx solid #f0f3f8;
					i{
						margin-right: 5rpx;
						width: 30rpx;
						height: 30rpx;
					}
				}
				.content{
					padding: 25rpx 0rpx 00rpx;
					display: flex;
					flex-wrap: wrap;
					width: 100%;
					.item{
						margin-bottom: 20rpx;
						display: flex;
						flex-direction: column;
						align-items: center;
						flex-shrink: 0;
						width: 25%;
						.icon{
							margin-bottom: 10rpx;
							border-radius: 20rpx;
							overflow: hidden;
							i{
								width: 75rpx;
								height: 75rpx;
								vertical-align: bottom;
							}
						}
						text{
							font-size: 26rpx;
							color: #333;
						}
					}
				}
			}
		}
	    .customer{
			display: flex;
			flex-direction: column;
			align-items: center;
			justify-content: center;
			width: 100%;
			height: 90vh;
			font-size: 28rpx;
			color: #606266;
			image{
				width: 500rpx;
				height: 400rpx;
			}
		}
	}
</style>