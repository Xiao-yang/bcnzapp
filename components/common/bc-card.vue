<template>
	<view class='box' :style="{'padding': cardType === 'item' ? '0rpx 10rpx' : '0rpx 20rpx'}">
		<!-- 轮播 -->
		<view class="swiper" v-if="cardType === 'slide'">
			<u-swiper circular indicator keyName="image" :list="swiperList" radius="15rpx" height="280rpx"
				@click="handleSwiper"></u-swiper>
		</view>
		<!-- 文章 -->
		<view class="article" v-else-if="cardType === 'list'">
			<view class="article_title">
				<view class="article_title_text">
					{{cardData.box_name}}
				</view>
				<view class="article_title_more" @click="handleGoArticle">
					<text>更多</text>
					<u-icon name="arrow-right" color="#666" size="30rpx"></u-icon>
				</view>
			</view>
			<view class="article_content">
				<view class="article_box" v-for="(item, index) in cardData.box_list" :key="index" @click="handleGo(item)">
					<view class="article_box_item">
						<view class="title">
							<image src="/static/icon/wz.png" mode=""></image>
							<text class="bc-line-1">{{item.name === 'article' ? item.data.title : item.data.name}}</text>
						</view>
						<view class="unit" v-if="item.name === 'goods'">
							规格
						</view>
						<view class="other" v-if="item.name === 'goods'">
							其他
						</view>
						<!-- <view class="other" v-if="item.name === 'article'">
							{{item.data.author}}
						</view> -->
					</view>
				</view>
			</view>
		</view>
		<!-- 橱窗 -->
		<!-- <view class="shop" v-else-if="cardType === 'item'">
			<up-waterfall v-model="cardData.box_list" ref="uWaterfallRef">
				<template v-slot:left="{leftList}">
					<view class="shop_item" v-for="(item, index) in leftList" :key="index" @click="handleGoGoods(item)">
						<view class="goods">
							<view class="goods_img">
								<image :src="item.data.image" mode="widthFix"></image>
							</view>
							<view class="info" v-if="item.name === 'goods'">
								<view class="name">
									{{item.data.title}}
								</view>
								<view class="price">
									<text>￥</text>{{item.price}}
								</view>
								<view class="unit">
									150克*50瓶/件
								</view>
							</view>
							<view class="info" v-else-if="item.name === 'article'">
								<view class="info_title bc-line-2">
									{{item.data.title}}
								</view>
							</view>
							<view class="info" v-else-if="item.name === 'activity'">
								<view class="info_title bc-line-2">
									{{item.data.title}}
								</view>
							</view>
							<view class="info" v-else-if="item.name === 'advertising'">
								<view class="info_title bc-line-2">
									{{item.data.name}}
								</view>
							</view>
						</view>
					</view>
				</template>
				<template v-slot:right="{rightList}">
					<view class="shop_item" v-for="(item, index) in rightList" :key="index" @click="handleGoGoods(item)">
						<view class="goods">
							<view class="goods_img">
								<image :src="item.data.image" mode="widthFix"></image>
							</view>
							<view class="info" v-if="item.name === 'goods'">
								<view class="name">
									{{item.data.title}}
								</view>
								<view class="price">
									<text>￥</text>{{item.price}}
								</view>
								<view class="unit">
									150克*50瓶/件
								</view>
							</view>
							<view class="info" v-else-if="item.name === 'article'">
								<view class="info_title bc-line-2">
									{{item.data.title}}
								</view>
							</view>
							<view class="info" v-else-if="item.name === 'activity'">
								<view class="info_title bc-line-2">
									{{item.data.title}}
								</view>
							</view>
							<view class="info" v-else-if="item.name === 'advertising'">
								<view class="info_title bc-line-2">
									{{item.data.name}}
								</view>
							</view>
						</view>
					</view>
				</template>
			</up-waterfall>
			<up-divider text="没有更多了" textSize="26rpx"></up-divider>
		</view> -->
		<!-- 图标 -->
		<view class="icon" v-else-if="cardType === 'icon'">
			<view class="menu">
				<view class="menu_item" v-for="(item, index) in cardData.box_list" :key="index">
					<image :src="item.data.image" mode=""></image>
					<text class="bc-line-1">{{item.data.title}}</text>
				</view>
			</view>
		</view>
	</view>
</template>

<script setup>
	const emit = defineEmits(['cardClick']);
	const props = defineProps({
		cardType: {
			type: String,
			default: ''
		},
		cardData: {
			type: Object,
			default: {}
		}
	});
	const swiperList = ref([])
	const list = ref([])
	
	// 数据处理
	if(props.cardType === 'slide'){
		swiperList.value = props.cardData.box_list.map(item =>{
			return {
				item,
				...item.data
			}
		})
	}
	
	const handleGoArticle = (() =>{
		uni.navigateTo({
			url: "/pages/other/article/index"
		})
	})
	
	const handleGoGoods = ((item) =>{
		console.log(item);
	})

	const handleGo = ((item) =>{
		if(item.name = 'article'){
			uni.navigateTo({
				url: "/pages/other/article/detail?id=" + item.data.article_id
			})
		}
	})
	
	const handleSwiper = (() =>{
		
	})
</script>

<style lang='scss' scoped>
	.box {
		border-radius: 15rpx;

		.swiper {
			margin-bottom: 20rpx;
		}

		.article {
			margin-bottom: 20rpx;
			padding: 15rpx 10rpx 15rpx 20rpx;
			font-size: 28rpx;
			background-color: #fff;
			border-radius: 15rpx;
			.article_title{
				margin-bottom: 10rpx;
				display: flex;
				align-items: center;
				justify-content: space-between;
				.article_title_text{
					font-size: 32rpx;
					color: #000;
				}
				.article_title_more{
					display: flex;
					align-items: center;
					font-size: 24rpx;
					color: #666;
				}
			}
			.article_content{
				padding: 0rpx 15rpx 0rpx 0rpx;
				color: #333;
				.article_box{
					.article_box_item{
						margin-bottom: 10rpx;
						.title{
							display: flex;
							align-items: center;
							margin-right: 10rpx;
							image{
								margin-right: 15rpx;
								width: 45rpx;
								height: 45rpx;
							}
							text{
								flex: 1;
								line-height: 45rpx;
							}
						}
						.unit{
							
						}
						.other{
							
						}
					}
				}
			}
		}

		.shop {
			margin-bottom: 20rpx;
			width: 100%;
			::v-deep .u-column{
				width: 50%;
			}
			image{
				width: 100%;
				background-color: #fff;
				vertical-align: bottom;
				border-radius: 15rpx 15rpx 0rpx 0rpx;
			}
			.shop_item{
				margin: 0rpx 10rpx 20rpx 10rpx;
				.goods{
					font-size: 28rpx;
					.goods_img{
						
					}
					.info{
						padding: 10rpx;
						background-color: #fff;
						border-radius: 0rpx 0rpx 15rpx 15rpx;
						.name{
							
						}
						.price{
							margin: 5rpx 0rpx;
							font-size: 32rpx;
							color: red;
							text{
								font-size: 24rpx;
							}
						}
						.unit{
							display: inline-block;
							padding: 3rpx 20rpx;
							font-size: 24rpx;
							background-color: #f56c6c;
							color: #fff;
							border-radius: 20rpx;
						}
						.info_title{
							line-height: 40rpx;
							min-height: 80rpx;
						}
					}
				}
			}
		}

		.icon {
			margin-bottom: 20rpx;
			background-color: #fff;
			border-radius: 15rpx;
			.menu{
				padding: 20rpx 0rpx 10rpx;
				display: flex;
				align-items: center;
				flex-wrap: wrap;
				width: 100%;
				.menu_item{
					padding: 0rpx 5rpx;
					flex-shrink: 0;
					margin: 5rpx 0rpx 15rpx;
					display: flex;
					flex-direction: column;
					align-items: center;
					width: 25%;
					font-size: 26rpx;
					image{
						margin-bottom: 15rpx;
						width: 80rpx;
						height: 80rpx;
					}
					text{
						text-align: center;
						height: 30rpx;
					}
				}
			}
		}
	}
</style>