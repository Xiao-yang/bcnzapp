<template>
	<view class="box">
		<bc-title title="选择适销区域"></bc-title>
		<view class="content" :style="{height: `calc(100vh - ${statusBarHeight + 44}px - 120rpx)`}">
			<view class="list">
				<view :class="['item', levelIndex1 === index ? 'active' : '']" v-for="(item, index) in areaList" :key="item.code" @click="handleChange1(item, index)">
					<view class="">
						<checkbox-group @change="checkboxChange(item)">
							<checkbox :checked="item.isCheck" :name="item.code"></checkbox >
						</checkbox-group>
					</view>
					<view class="">
						{{item.name}}
					</view>
				</view>
			</view>
			<view class="list" style="border-left: 1rpx solid #f6f7f9;border-right: 1rpx solid #f6f7f9;">
				<view :class="['item', levelIndex2 === index ? 'active' : '']" v-for="(item, index) in level2" :key="item.code" @click="handleChange2(item, index)">
					<view class="">
						<checkbox-group @change="checkboxChange(item)">
							<checkbox :checked="item.isCheck" :name="item.code"></checkbox >
						</checkbox-group>
					</view>
					<view class="">
						{{item.name}}
					</view>
				</view>
			</view>
			<view class="list">
				<view class="item" v-for="item in level3" :key="item.code">
					<view class="">
						<checkbox-group @change="checkboxChange(item)">
							<checkbox :checked="item.isCheck" :name="item.code"></checkbox >
						</checkbox-group>
					</view>
					<view class="">
						{{item.name}}
					</view>
				</view>
			</view>
		</view>
		<view class="btn">
			<view class="" @click="handleCommit">
				确定
			</view>
		</view>
	</view>
</template>

<script setup>
	import { getNewAllAddress } from '@/api/utils.js'
	
	const areaList = ref([])
	const newList = ref([])
	const statusBarHeight = ref(0)
	const level2 = ref([])
	const level3 = ref([])
	const levelIndex1 = ref(0)
	const levelIndex2 = ref(0)
	
	onLoad((option) => {
		statusBarHeight.value = uni.getSystemInfoSync()['statusBarHeight'];
		newList.value = uni.getStorageSync('addressData')
		getAddressData()
	})
	
	const handleChange1 = ((item, index) =>{
		levelIndex1.value = index
		levelIndex2.value = 0
		level2.value = item.children
		handleChange2(level2.value[0], 0)
	})
	
	const handleChange2 = ((item, index) =>{
		levelIndex2.value = index
		level3.value = item.children
		hasSelect()
	})
	
	const checkboxChange = ((item) =>{
		if(item.isCheck){
			item.isCheck = false
			let I = newList.value.findIndex(it => it.code == item.code)
			newList.value.splice(I, 1)
		}else{
			item.isCheck = true
			newList.value.unshift(JSON.parse(JSON.stringify(item)))
		}
	})
	
	const handleCommit = (() =>{
		uni.navigateBack({
			delta:1,
			success: () => {
				uni.$emit('sendAddress', newList.value)
			}
		})
	})
	
	const getAddressData = (() =>{
		getNewAllAddress({region_level: '3'}).then(res =>{
			areaList.value = res;
			level2.value = areaList.value[0].children
			level3.value = level2.value[0].children
			
			hasSelect()
		}).catch(err =>{
			uni.$u.toast(err.msg);
		})
	})
	
	const hasSelect = (() =>{
		if(newList.value.length > 0){
			// 使用Set来存储newList.value中的id
			let goodsIdArr = new Set(newList.value.map(item => item.code));  
			  
			// 遍历arrList.value，更新isCheck属性  
			areaList.value.forEach(item => {  
			    item.isCheck = goodsIdArr.has(item.code);  
			});  
			level2.value.forEach(item => {
			    item.isCheck = goodsIdArr.has(item.code);  
			});  
			level3.value.forEach(item => {
			    item.isCheck = goodsIdArr.has(item.code);  
			});  
		}
	})
</script>
<style>
	page {
		background-color: #fff;
	}
</style>
<style lang="scss" scoped>
	.box {
		.content {
			display: flex;
			font-size: 28rpx;
			.list{
				padding: 0rpx 10rpx;
				width: 33%;
				height: 100%;
				overflow-y: scroll;
				.item{
					padding: 10rpx;
					display: flex;
					align-items: center;
					view:nth-child(2){
						flex: 1;
					}
				}
				.active{
					color: #00a0ac;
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
			z-index: 9;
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