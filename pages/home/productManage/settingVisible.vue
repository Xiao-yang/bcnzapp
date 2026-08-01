<template>
    <view class='box'>
        <bc-title title="设置可见采购商"></bc-title>
		<view class="content">
			<view class="cell">
				<view class="title">
					商品名称:
				</view>
				<view class="detail">
					{{goodsData.goods_name}}
				</view>
			</view>
			<view class="cell">
				<view class="title">
					商品单位:
				</view>
				<view class="detail">
					{{goodsData.goods_unit ? (goodsData.goods_unit + (goodsData.goods_unit_name && goodsData.goods_unit_name.length > 2 ? goodsData.goods_unit_name.slice(0,goodsData.goods_unit_name.indexOf('/')) : '') + ' x ' + (goodsData.goods_unit_scale + goodsData.goods_spec)) : ''}}
				</view>
			</view>
			<view class="cell">
				<view class="title">
					宝乡通价:
				</view>
				<view class="detail">
					{{goodsData.goods_web_price}}元
				</view>
			</view>
			<view class="cell">
				<view class="title">
					VIP售价:
				</view>
				<view class="detail">
					{{goodsData.vip_price}}元
				</view>
			</view>
			<!-- <view class="cell">
				<view class="title">
					宝秤农资价:
				</view>
				<view class="detail">
					{{goodsData.goods_sale_price}}元
				</view>
			</view> -->
			<view class="cell">
				<view class="title">
					可见采购商:
				</view>
				<view class="detail" @click="showVisible = true">
					<text>
					    {{visibleId === 1 ? '全部可见' : visibleId === 2 ? '全部不可见' : visibleId === 3 ? '部分可见' : '部分不可见'}}
					</text>
					<i class="t-icon t-icon-youbian1"></i>
				</view>
			</view>
		</view>
        <view class="btn">
        	<view class="" @click="updateMerchantCustomerGoodsSeeSetting">
        		保存
        	</view>
        </view>
		<selectVisible :visibleList="visibleList" :visibleId="visibleId" :showVisible="showVisible" @close="showVisible = false" @commit="handleCommitVisible"></selectVisible>
	</view>
</template>

<script setup>
	import selectVisible from '../components/select-visible.vue';
	import {
		loginStore
	} from '@/store/login.js'
	const loginInfo = loginStore()
	const {
		userInfo
	} = storeToRefs(loginInfo)
	import {
		goodsDetail
	} from '@/api/home.js'
	import {
		merchantCustomerGoodsSeeInfo,
		merchantCustomerGoodsSeeSetting
	} from "@/api/customer.js"
	
	const goodsData = ref({})
	const showVisible = ref(false)
	const visibleId = ref(1)
	const visibleList = ref([])
	const visibleParams = ref({
		goods_id: '',
		employee_id: '',
		see_type: '',
		customer_id_list: [],
		role_template : 7
	})
	
	onLoad((options) =>{
		visibleParams.value.goods_id = options.id
		visibleParams.value.employee_id = userInfo.value.user_id
		getDetail(options.id)
		getMerchantCustomerGoodsSeeInfo(options.id)
	})
	
	const updateMerchantCustomerGoodsSeeSetting = (() =>{
		merchantCustomerGoodsSeeSetting(visibleParams.value).then(res =>{
			uni.$u.toast('更新成功!');
			setTimeout(() =>{
				uni.navigateBack({
					delta:1,
					success: () => {
						uni.$emit('editProduct')
					}
				})
			},300)
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
	
	const handleCommitVisible = ((id, arr) =>{
		visibleParams.value.see_type = id
		visibleId.value = id
		if(arr){
			visibleParams.value.customer_id_list = arr
		}else{
			visibleParams.value.customer_id_list = []
		}
		showVisible.value = false
	})
	
	const getDetail = ((id) =>{
		goodsDetail({
            pick_id: 0,
            goods_id: id
        }).then(res =>{
			goodsData.value = res
		}).catch(err => {
			uni.$u.toast(err.msg);
		})
	})
	
	const getMerchantCustomerGoodsSeeInfo = ((id) =>{
		merchantCustomerGoodsSeeInfo({
            goods_id: id,
            employee_id: userInfo.value.user_id
        }).then(res =>{
			if(res.see_type){
				visibleId.value = res.see_type
				visibleList.value = res.customer_list
				visibleParams.value.see_type = res.see_type
				visibleParams.value.customer_id_list = res.customer_list.map(item => item.id)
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
    .box{
		width: 100%;
		.search{
			padding: 0rpx 20rpx;
			display: flex;
			align-items: center;
			width: 100%;
			height: 120rpx;
			background-color: #fff;
		}
		.content{
			margin-top: 20rpx;
			background-color: #fff;
			overflow-y: scroll;
			font-size: 28rpx;
			.cell{
				padding: 20rpx;
				display: flex;
				align-items: center;
				justify-content: space-between;
				border-bottom: 1rpx solid #f3f4f6;
				.title{
					margin-right: 20rpx;
				}
				.detail{
					display: flex;
					align-items: center;
					justify-content: flex-end;
					text-align: right;
					flex: 1;
				}
			}
		}
		.btn{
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
			view{
				display: flex;
				align-items: center;
				justify-content: center;
				height: 75rpx;
				width: 100%;
				background-color: #00a0ac;
				color: #fff;
			}
		}
	}
</style>