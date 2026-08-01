<template>
	<view class='box'>
		<view class="header" :style="{paddingTop: statusBarHeight + 'px'}">
			<view class="info">
				<view class="title" @click="goBack">
					<u-icon name="arrow-left" color="#92959b" size="36rpx"></u-icon>
				</view>
				<view class="text" @click="handleSearch">
					<up-icon name="search" color="#b0b0b0" size="40rpx"></up-icon>
					<text>搜索</text>
				</view>
				<view class="btn">
					<image src="/static/icon/chat/add.png" mode="" @click="handleAddFriend"></image>
				</view>
			</view>
		</view>
		<!-- 占位 -->
		<view :style="{width: '100%',height: `calc(100rpx + ${statusBarHeight+'px'})`}"></view>
		<!-- 内容 -->
		<view class="content" v-if="customerList.length > 0">
		    <up-index-list :index-list="indexList">
		    	<template v-for="(item, index) in itemArr">
		    		<up-index-item class="list">
		    			<up-index-anchor :text="indexList[index]" height="45rpx" bgColor="#f1f1f1"></up-index-anchor>
		    			<view class="item" v-for="(cell, index) in item">
		    				<view class="img">
		    					<bc-image :src="cell.user_image" width="80" height="80" radius="10" errorImage="/static/status/np-friend.png"></bc-image>
		    				</view>
		    				<view class="info">
		    					<view class="top">
		    						<view class="text">
		    							<view class="name">
		    								<i class="t-icon t-icon-vip-fill" v-if="/vip/i.test(cell.level_name)"></i>
		    								{{cell.name}}
		    							</view>
		    							<view class="phone">
		    								电&emsp;&emsp;&emsp;&emsp;话：{{cell.phone}}
		    							</view>
										<view class="phone">
											下&ensp;单&ensp;数&emsp;量：{{cell.order_info.order_count}}
										</view>
										<view class="phone">
											最后下单时间：{{cell.order_info.last_order}}
										</view>
		    						</view>
		    						
		    					</view>
		    					<view class="bottom">
		    						<view class="btn" @click.stop="handleShowGoods(cell)">
		    							客户可见商品
		    						</view>
		    						<view class="btn" style="background-color: #fd7d7d;color: #fff;" @click.stop="handleCoupon(cell.user)">
		    							优惠券
		    						</view>
		    						<view class="btn" @click.stop="handleApply(cell)">
		    							申请VIP
		    						</view>
		    					</view>
		    				</view>
		    			</view>
		    		</up-index-item>
		    	</template>
		    </up-index-list>
		</view>
		<view class="content" v-else>
		    <bc-loadmore :status="loadStatus" iconColor="#f56c6c" bgColor="#f0f3f8"></bc-loadmore>
		</view>
		
		<up-popup :show="showPop" mode="center" @close="showPop = false">
			<view class="pop">
				<view class="cell">
					<view class="title">客户名称：</view>
					<view class="text">{{applyData.name}}</view>
				</view>
				<view class="cell">
					<view class="title">客户号码：</view>
					<view class="text">{{applyData.phone}}</view>
				</view>
				<view class="cell">
					<view class="title">客户等级：</view>
					<view class="text" @click="handleTest" style="color: #f56c6c;">
						{{applyData.level_name}}
						<i class="t-icon t-icon-qiehuan1"></i>
					</view>
				</view>
				<view class="cell">
					<view class="title">备&emsp;&emsp;注：</view>
					<view class="text">
						<textarea type="text" placeholder="备注" :auto-height="true" maxlength="50" v-model="applyData.note" />
					</view>
				</view>
				<view class="btn" @click="handleCommit">
					确认申请
				</view>
			</view>
		</up-popup>
		<selectLevel :levelId="applyData.level_id" :showLevel="showLevel" @close="showLevel = false" @commit="handleCommitLevel"></selectLevel>
	</view>
</template>

<script setup>
	import { pinyin } from "pinyin-pro";
	import selectLevel from '../../home/components/select-level.vue';
	import { pageSkipCheck } from '@/utils/tools.js'
	import {
		merchantMyCustomerList,
		merchantCustomerLevelApplyCreate
	} from '@/api/customer.js'
	
	const statusBarHeight = ref('')
	const loadStatus = ref('loading')
	const customerList = ref([])
	const params = reactive({
		desc: "yes",
		order_by: "id",
		page: 1,
		size: 10000,
		keyword: "",
		export: 0,
		role_template : 7
	})
	const tabList = ref([  
	    { name: '普通客户' },  
	    { name: 'VIP客户' }
	])
	const showPop = ref(false)
	const applyData = ref({
		customer_id: '',
		level_id: '',
		level_name: '',
		note: "",
		name: '',
		phone: '',
	})
	const showLevel = ref(false)
	
	const indexList = ref([]);  
	const itemArr = ref([]);
	
	onLoad(() =>{
		statusBarHeight.value = uni.getSystemInfoSync()['statusBarHeight']
		getCustomerList()
	})
	
	const goBack = (() =>{
		uni.navigateBack()
	})
	
	const handleCommit = (() =>{
		merchantCustomerLevelApplyCreate(applyData.value).then(res => {
			uni.$u.toast("申请成功");
			showPop.value = false
			params.page = 1
			getCustomerList()
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
	
	const handleApply = ((item) =>{
		if(pageSkipCheck('申请VIP', 'btn', '申请VIP')){
			showPop.value = true
			applyData.value.customer_id = item.id
			applyData.value.level_id = item.level
			applyData.value.level_name = item.level_name
			applyData.value.phone = item.phone
			applyData.value.name = item.name
			applyData.value.note = ''
		}
	})
	
	const handleTest = (() =>{
		showLevel.value = true
	})
	
	const handleCommitLevel = ((e) =>{
		applyData.value.level_id = e.id
		applyData.value.level_name = e.name
		showLevel.value = false
	})
	
	const handleGoChat = ((item) =>{
		uni.navigateTo({
			url:'/pages/chat/friend/friendInfo',//跳转的页面
			success: (res) => {
			    res.eventChannel.emit('friendInfo', {
					data: item
				})
			}
		})
	})
	
	const handleShowGoods = ((cell) =>{
		uni.navigateTo({
			url: `/pages/home/customerManage/visibleGoods?id=${cell.id}&user=${cell.user}`
		})
	})
	
	const handleCoupon = ((id) =>{
		uni.navigateTo({
			url: `/pages/home/customerManage/userCoupon?id=${id}`
		})
	})
	
	const handleAddFriend = (() =>{
		uni.navigateTo({
			url: "/pages/chat/friend/addFriend"
		})
	})
	
	const handleSearch = (() =>{
		uni.navigateTo({
			url: "/pages/chat/friend/searchFriend"
		})
	})
	
	// 获取数据
	const getCustomerList = (() => {
		loadStatus.value = 'loading'
		merchantMyCustomerList(params).then(res => {
			customerList.value = res.list
			if (customerList.value.length === 0) {
				loadStatus.value = 'empty';
			} else if (res.list.length < params.size) {
				loadStatus.value = 'nomore';
			} else if (res.count === customerList.value.length) {
				loadStatus.value = 'nomore';
			} else {
				loadStatus.value = 'loadmore';
			}
			
			if(customerList.value.length > 0){
				let arr = transformData(customerList.value)
				indexList.value = arr.map(item => item.lat)
				itemArr.value = arr.map(item => item.data)
			}
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
	
	// 处理客户数据
	const transformData = ((data) =>{
		const result = {};
		// 定义特殊字符、表情和数字的正则表达式
		const specialCharRegex = /[^a-zA-Z0-9\u4e00-\u9fa5]/;  // 判断特殊字符或表情
		const numberRegex = /^[0-9]/;  // 判断是否以数字开头
		data.forEach(item => {
		    if (!item.name) return;
		    // 获取 name 字段的首字母
		    const firstChar = item.name[0];
		    let firstLetter = '';
		    // 如果首字符是特殊字符、表情或数字，归类到 '#'
		    if (specialCharRegex.test(firstChar) || numberRegex.test(firstChar)) {
		        firstLetter = '#';
		    } else {
		        // 获取拼音首字母并转换为大写
		        firstLetter = pinyin(firstChar, { pattern: "first", toneType: "none" }).toUpperCase();
		    }
		    // 如果该首字母分类不存在，初始化一个空数组
		    if (!result[firstLetter]) {
		        result[firstLetter] = [];
		    }
		    // 添加数据到对应的分类
		    result[firstLetter].push(item);
		});
	
		// 转换成符合格式的结果，并按照拼音首字母进行排序
		const finalResult = Object.keys(result)
		    .sort() // 按字母顺序排序
		    .map(key => ({
		        lat: key,
		        data: result[key]
		    }));
		return finalResult;
	})
</script>

<style>
	page {
		background-color: #f0f3f8;
	}
</style>
<style lang='scss' scoped>
	.box {
		width: 100%;

		.header {
			position: fixed;
			left: 0;
			top: 0;
			width: 100%;
			height: 100rpx;
			background-color: #fff;
			z-index: 9;
			border-bottom: 1rpx solid #f0f3f8;

			.info {
				padding: 20rpx 10rpx 20rpx 0rpx;
				display: flex;
				align-items: center;
				justify-content: space-between;
				width: 100%;
				height: 100rpx;
				background-color: #fff;

				.title {
					padding: 0rpx 10rpx 0rpx 20rpx;
					font-size: 34rpx;
					font-weight: bold;
				}

				.text {
					margin: 0rpx 10rpx;
					display: flex;
					align-items: center;
					justify-content: center;
					font-size: 28rpx;
					color: #777;
					background-color: #f3f3f3;
					height: 60rpx;
					line-height: 60rpx;
					text-align: center;
					border-radius: 10rpx;
					flex: 1;
				}

				.btn {
					display: flex;
					align-items: center;
					height: 100%;
					image {
						margin-left: 20rpx;
						width: 50rpx;
						height: 50rpx;
					}
				}
			}
			.tabs{
				height: 70rpx;
				background-color: #fff;
				border-bottom: 1rpx solid #f0f3f8;
				::v-deep .u-tabs__wrapper__nav__item{
					width: 25%;
					height: 70rpx !important;
					font-size: 30rpx !important;
				}
			}
		}
		.content{
			width: 100%;
			.list{
				width: 100%;
				.item {
					padding: 25rpx 30rpx 0rpx;
					display: flex;
					justify-content: space-between;
					background-color: #fff;
				
					.img {
						margin-right: 20rpx;
				
						image {
							width: 80rpx;
							height: 80rpx;
							border-radius: 10rpx;
						}
					}
				
					.info {
						padding-bottom: 15rpx;
						flex: 1;
						border-bottom: 1rpx solid #f0f3f8;
				
						.top {
							display: flex;
							align-items: center;
							justify-content: space-between;
							height: 160rpx;
				
							.text {
								flex: 1;
				
								.name {
									display: flex;
									align-items: center;
									color: #333;
									font-size: 32rpx;
									
									i{
										width: 50rpx;
										height: 50rpx;
									}
								}
				
								.phone {
									color: #808388;
									font-size: 28rpx;
								}
							}
				
							.tip {
								color: #808388;
								font-size: 28rpx;
							}
				
							
						}
						.bottom{
							padding-right: 30rpx;
							margin-top: 15rpx;
							display: flex;
							align-items: center;
							justify-content: flex-end;
							flex-wrap: wrap;
							.btn {
								margin-left: 15rpx;
								padding: 6rpx 20rpx;
								font-size: 26rpx;
								background-color: #f2f2f2;
								color: #484848;
								border-radius: 15rpx;
							}
						}
					}
				}
			}
		}
		.pop{
			padding: 60rpx 40rpx 20rpx;
			width: 80vw;
			background-color: #fff;
			.cell{
				margin-bottom: 20rpx;
				display: flex;
				font-size: 28rpx;
				.title{
					color: #333;
				}
				.text{
					flex: 1;
					color: #666;
					textarea{
						padding: 2rpx 0rpx 10rpx;
						width: 100%;
						font-size: 28rpx;
						border-bottom: 1rpx solid #e8e8e8;
					}
				}
			}
			.btn{
				margin-top: 50rpx;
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
		}
		
		/* ::v-deep .u-index-list__letter{
			padding-right: 2rpx !important;
		}
		::v-deep .u-index-list__letter__item{
			width: 20px;
			height: 20px;
		}
		::v-deep .u-index-list__letter__item__index{
			font-size: 14px !important;
			line-height: 14px !important;
		} */
	}
</style>