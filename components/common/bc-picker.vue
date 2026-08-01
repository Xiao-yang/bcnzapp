<template>
    <up-popup :show="show" :round="10" mode="bottom" @close="close">
    	<view class="pop">
    		<view class="top">
    			<view class="close" @click="cancel">
    				取消
    			</view>
				<view class="title bc-line-1" v-if="title">
					{{title}}
				</view>
				<view class="commit" @click="commit">
					确定
				</view>
    		</view>
			<view class="content">
				<picker-view :value="defaultIndex" @change="handleChange" class="picker-view">
					<picker-view-column>
						<view class="item" v-for="(item, index) in columns" :key="index">{{item[keyName]}}</view>
					</picker-view-column>
				</picker-view>
			</view>
    	</view>
    </up-popup>
</template>

<script setup>
	const emit = defineEmits(['commit', 'cancel', 'close']);
    const props = defineProps({
    	show: {
    		type: Boolean,
    		default: false
    	},
    	columns: {
    		type: Array,
    		default: []
    	},
    	keyName: {
    		type: String
    	},
    	title: {
    		type: String,
    		default: ''
    	},
    	cancelText: {
    		type: String,
    		default: '取消'
    	}
    });
	const index = ref(0)
	const data = ref({})
	const defaultIndex = ref([0])
	
	const handleChange = ((e) =>{
		index.value = e.detail.value[0]
	})
	
	const commit = (() =>{
		if(props.columns.length <= 0){
			return uni.$u.toast('暂无数据，请关闭重试');
		}
		defaultIndex.value = [index.value]
		data.value = props.columns[index.value]
		emit('commit', data.value, index.value)
	})
	
	const close = (() =>{
		emit('close')
	})
	
	const cancel = (() =>{
		emit('cancel')
	})
</script>

<style lang='scss' scoped>
    .pop{
		padding-top: 20rpx;
		width: 100%;
		font-size: 30rpx;
		
		.top{
			display: flex;
			align-items: center;
			justify-content: space-between;
			background-color: #fff;
			
			.close{
				padding: 0rpx 20rpx;
				color: #ccc;
			}
			.title{
				margin: 0rpx 20rpx;
				font-size: 32rpx;
				text-align: center;
				flex: 1;
			}
			.commit{
				padding: 0rpx 20rpx;
				color: $theme-color;
			}
		}
		.content{
			padding: 0rpx 20rpx;
			display: flex;
			align-items: center;
			justify-content: center;
			width: 100%;
			height: 400rpx;
			.picker-view {
				width: 100%;
				height: 400rpx;
				text-align: center;
				line-height: 34px !important;
			}
		}
	}
</style>