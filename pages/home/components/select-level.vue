<template>
	<view class='box'>
		<up-popup :show="showLevel" mode="bottom" @close="close" @open="open">
			<view class="pops">
				<view class="pops_list">
					<scroll-view scroll-y="true" :style="{ 'height': `calc(50vh)`}"
						@scrolltolower="handleLoad">
						<view :class="['item', Index === index ? 'active' : '']" v-for="(item,index) in levelData" :key="index" @click="handleSelect(item, index)">
							<view class="title">
								等级名称：{{item.name}}
							</view>
							<!-- <view class="text">
								等&emsp;&emsp;级：{{item.level}}
							</view> -->
							<view class="text">
								默认等级：{{item.is_default == 0 ? '否' : '是'}}
							</view>
						</view>
						<bc-loadmore :status="loadStatus" iconColor="#f56c6c"></bc-loadmore>
					</scroll-view>
				</view>
				<view class="pops_btn" @click="handleCommit">
					<view class="">
						确定
					</view>
				</view>
			</view>
		</up-popup>
	</view>
</template>

<script setup>
	import { pageSkipCheck } from '@/utils/tools.js'
    import {
		merchantCustomerLevelList
	} from "@/api/customer.js"
	const emit = defineEmits(['close', 'commit']);
	const props = defineProps({
		showLevel: {
			type: Boolean,
			default: true
		},
		levelId: {
			type: Number,
			default: 0
		}
	});
	
	const loadStatus = ref('loading')
	const params = reactive({
		desc: "yes",
		order_by: "id",
		page: 1,
		size: 20,
		keyword: "",
		export: 0,
		status: 1
	})
	const levelData = ref([])
	const Index = ref(0)
	const Item = ref(null)

    const close = (() =>{
		emit('close')
	})
	
	const open = (() =>{
		let I = levelData.value.findIndex(item => item.id == props.levelId)
		if(I !== -1){
			Index.value = I
		}else{
			Index.value = 0
		}
		if(levelData.value.length <= 0){
			getLevelList()
		}
	})
	
	const handleCommit = (() =>{
		if(!Item.value){
			uni.$u.toast('请选择等级');
			return
		}
		if(/vip/i.test(Item.value.name)){ // 申请VIP客户判断有无权限
			if(pageSkipCheck('申请VIP', 'btn', '申请VIP')){
				emit('commit', Item.value)
			}
		}else{ // 普通客户
			emit('commit', Item.value)
		}
	})
	
	const handleSelect = ((item, index) =>{
		Index.value = index
		Item.value = item
	})
	
	const getLevelList = (() => {
		loadStatus.value = 'loading'
		merchantCustomerLevelList(params).then((res) => {
			if (params.page == 1) {
				levelData.value = res.list
				Item.value = levelData.value[0]
			} else {
				levelData.value = [...levelData.value, ...res.list]
			}
			if (levelData.value.length === 0) {
				loadStatus.value = 'empty';
			} else if (res.list.length < params.size) {
				loadStatus.value = 'nomore';
			} else if (res.count === levelData.value.length) {
				loadStatus.value = 'nomore';
			} else {
				loadStatus.value = 'loadmore';
			}
			
		}).catch(err => {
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
			getLevelList()
		}, 100);
	})
</script>

<style lang='scss' scoped>
	.box {
		.pops{
			position: relative;
			padding: 20rpx;
			.pops_tabs{
				border-bottom: 1rpx solid #f7f7f7;
				::v-deep .u-tabs__wrapper__nav__item{
					width: 25%;
				}
			}
			.pops_list{
				padding-bottom: 70rpx;
				.item{
					padding: 15rpx;
					margin: 15rpx 0rpx;
					background-color: #f7f7f7;
					border-radius: 10rpx;
					.title{
						margin-bottom: 5rpx;
						font-size: 28rpx;
						color: #333;
					}
					.text{
						font-size: 26rpx;
						color: #666;
					}
				}
				.active{
					background-color: #dafbf2;
					border: 1rpx solid $theme-color;
				}
			}
			.pops_btn{
				display: flex;
				align-items: center;
				justify-content: center;
				position: absolute;
				left: 0;
				bottom: 0;
				background-color: #fff;
				width: 100%;
				height: 90rpx;
				border-top: 1rpx solid #f7f7f7;
				view{
					display: flex;
					align-items: center;
					justify-content: center;
					width: 90%;
					height: 70rpx;
					background-color: $theme-color;
					border-radius: 5rpx;
					color: #fff;
				}
			}
		}
	}
</style>