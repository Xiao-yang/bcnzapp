<template>
	<up-popup :show="show" mode="bottom" :closeOnClickOverlay="overlay" @close="handleClose">
	    <view class="pop">
	    	<view class="top">
	    		<view class="close" @click="handleClose">{{closeText}}</view>
				<view class="title">{{title}}</view>
				<view class="commit" @click="handleCommit">{{commitText}}</view>
	    	</view>
	    </view>
		<view class="picker">
			<picker-view class="picker_area" @change="handleChange" :style="{height: height + 'rpx'}" :value="Index">
				<picker-view-column>
					<view style="display: flex;justify-content: center;align-items: center;font-size: 30rpx;" v-for="(item,index) in areaList" :key="index">{{item.name}}</view>
				</picker-view-column>
				<picker-view-column v-if="level > 1">
					<template v-if="city">
						<view style="display: flex;justify-content: center;align-items: center;font-size: 30rpx;" v-for="(item,index) in city" :key="index">{{item.name}}</view>
					</template>
				</picker-view-column>
				<picker-view-column v-if="level > 2">
					<template v-if="area">
						<view style="display: flex;justify-content: center;align-items: center;font-size: 30rpx;" v-for="(item,index) in area" :key="index">{{item.name}}</view>
					</template>
				</picker-view-column>
			</picker-view>
		</view>
	</up-popup>
</template>

<script setup>
	import { getNewAllAddress, mgAreaListDetail } from '@/api/utils.js'
	const emit = defineEmits(['confirm', 'close', 'change']);
	// prop
	const props = defineProps({
		show: {
			type: Boolean,
			default: false
		},
		closeText: {
			type: String,
			default: '取消'
		},
		title: {
			type: String,
			default: '选择地址'
		},
		commitText: {
			type: String,
			default: '确认'
		},
		level: {
			type: Number,
			default: 3
		},
		height: {
			type: [Number, String],
			default: 450
		},
		overlay: {
			type: Boolean,
			default: true
		},
		isSMF: {
			type: Boolean,
			default: false
		}
	});
	const areaList = ref([])
	const Index = ref([0, 0, 0])
	// computed
	const city = computed(() => {
		let item = areaList.value[Index.value[0]];
		return item && item.children;
	})
	const area = computed(() => {
		let item = city.value && city.value[Index.value[1]]
		return item && item.children;
	})
	
	// 获取省市区数据
	const getColumns = (() =>{
		if(props.isSMF){
			mgAreaListDetail({region_level: String(props.level)}).then(res =>{
				areaList.value = res;
			}).catch(err =>{
				
			})
		}else{
			getNewAllAddress({region_level: String(props.level)}).then(res =>{
				areaList.value = res;
			}).catch(err =>{
				
			})
		}
	})()
	
	const handleChange =  (async (e) =>{
		let result = e.detail.value;
		for (let i = 0; i < result.length; i++) {
			let item = result[i];
			if (item === 0 || item) { // 0或者其他有效数值
				Index.value[i] = item
			}
		}
		await nextTick()
		let arr = [areaList.value[Index.value[0]]];
		if (props.level > 1) {
			arr.push(city.value[Index.value[1]])
		}
		if (props.level > 2) {
			arr.push(area.value[Index.value[2]])
		}
		emit('change', arr);
	})
	
	const handleClose = (() =>{
		emit('close');
	})
	
	const handleCommit = (() =>{
		let arr = [areaList.value[Index.value[0]]];
		if (props.level > 1) {
			arr.push(city.value[Index.value[1]])
		}
		if (props.level > 2) {
			arr.push(area.value[Index.value[2]])
		}
		emit('confirm', arr);
	})
</script>

<style lang='scss' scoped>
	.pop {
		width: 100%;
		.top{
			display: flex;
			justify-content: space-between;
			width: 100%;
			font-size: 30rpx;
			.close{
				padding: 20rpx;
			}
			.title{
				padding: 20rpx 0rpx;
				flex: 1;
				text-align: center;
			}
			.commit{
				padding: 20rpx;
			}
		}
	}
</style>