<template>
    <view class='box'>
        <bc-title title="购物车" :rightBtn="isAdmin?'完成':'管理'" @rightClick="handelIsAdmin"></bc-title>
		<view class="cart" v-if="cartData.length > 0">
			<view class="tip">
				<text style="color: #fa5b07;">提示：</text>暂不支持同时支付多家店铺商品！
			</view>
			<view class="content">
				<view class="goods_item" v-for="(item,index) in cartData" :key="index">
					<view class="merchants_name">
						<u-checkbox-group>
							<u-checkbox activeColor="#fe8512" ref="checkBox" :checked="item.shop.checked" shape="circle"
								@change="handleShopChange($event, index)" :label="item.shop.shop_name"></u-checkbox>
						</u-checkbox-group>
					</view>
					<u-checkbox-group style='width:100%' shape="circle">
						<view class="goods_detail_item" v-for="(pItem, pIndex) in item.product" :key="pIndex">
							<u-checkbox @change="handleGoodsChange($event,index,pIndex)" activeColor="#fe8512" shape="circle"
								:checked="pItem.checked" v-model="pItem.checked">
							</u-checkbox>
							<view class="goods_image">
								<bc-image width='128rpx' height='128rpx' :src="pItem.goods_image" radius="20rpx"></bc-image>
							</view>
							<view class="goods_detail_info">
								<view class="name bc-line-2">
									{{pItem.goods_name}}
								</view>
								<view class="unit" style="align-self: baseline">
									<!-- {{pItem.unit_name}} -->
								</view>
								<view class="price">
									<text class="DIN">¥{{pItem.goods_price}}</text>
									<view class="" v-show="!isAdmin">
										<up-number-box 
										    min="1"
										    integer
										    button-size="36rpx"
											v-model="pItem.count"
											@change="handleChangeNum($event,index,pIndex,pItem)"
										></up-number-box>
									</view>
								</view>
							</view>
						</view>
					</u-checkbox-group>
				</view>
			</view>
			<!-- 全选total结算 -->
			<view class="total">
				<view class="check_all" v-show="isAdmin">
					<u-checkbox-group>
						<u-checkbox activeColor="#fe8512" label="全选" name="全选" shape="circle"
							@change="handleChangeAll($event)" :checked="checkedAll">
						</u-checkbox>
					</u-checkbox-group>
				</view>
				<view class="box11"></view>
				<view class="result" v-if="!isAdmin">
					<text>共{{totalSum}}件</text>
					<text>合计:</text>
					<text>¥{{totalPrice}}</text>
					<view class="btn" :class="{active: totalSum >0?true: false}" @click="handelPay">
						去结算
					</view>
				</view>
				<view class="result" v-else>
					<view class="btn" :class="{active: totalSum >0?true: false}" @click="handelDelGoods">
						删除
					</view>
				</view>
			</view>
		</view>
		<view class="cart_null" v-else>
			<image src="../../static/icon/cart_null.png" mode=""></image>
			<view class="">购物车空空如也</view>
		</view>
    </view>
</template>

<script setup>
    import { mallCartList, mallCartUpdate, mallCartDelete } from "@/api/home.js"
	const isAdmin = ref(false)
	const cartData = ref([])
	
	// 计算选择的商品总数
	const totalSum = computed(() =>{
		let sum = 0
		cartData.value.forEach(item =>{
			item.product.forEach(pItem =>{
				if(pItem.checked){
					sum += Number(pItem.count)
				}
			})
		})
		return sum
	})
	// 计算选择的商品总价
	const totalPrice = computed(() =>{
		let price = 0
		cartData.value.forEach(item =>{
			item.product.forEach(pItem =>{
				if(pItem.checked){
					price += Number(pItem.goods_price) * Number(pItem.count)
				}
			})
		})
		return price.toFixed(2)
	})
	// 计算商品是否全选
	const checkedAll = computed(() =>{
		let bool = cartData.value.every(item => item.shop.checked)
		return bool
	})
	
	onLoad(() =>{
		getCartList()
	})
	
	// 切换管理
	const handelIsAdmin = (() =>{
		isAdmin.value = !isAdmin.value
		// 将所有的店铺商品反选
		if(!isAdmin.value){
			cartData.value.forEach((item, index) => {
				handleShopChange(false, index)
			})
		}
	})
	// 商品数量修改
	const handleChangeNum = ((e,index,pIndex,pItem) =>{
		cartData.value[index].product[pIndex].count = e.value
		// 接口修改购物车商品数量
		const obj = {
			note: '',
			cart_id: pItem.cart_id,
			count: pItem.count
		}
		mallCartUpdate(obj).then(res => {})
	})
	// 店铺全选反选
	const handleShopChange = ((e, index) =>{
		// 只能选择一家店铺商品付款，所以选择店铺时先将其他店铺反选掉
		// 当购物车存在多家店铺商品 并且有其他店铺商品选中 并且isAdmin为false的情况下
		let arr = []
		let Index
		// 遍历当前已选中的商家id
		cartData.value.forEach(item =>{
			item.product.forEach(pItem =>{
				if(pItem.checked){
					arr.push(pItem.shop_id)
				}
			})
		})
		if(arr.length > 0){
			// 判断已选中的商家id是否不等于当前选中的商家id,不同则清掉所有已选择的商家商品
			Index = arr.findIndex(item => item !== cartData.value[index].shop.shop_id)
			if(cartData.value.length > 1 && isAdmin.value === false && Index !== -1){
				cartData.value.forEach(item =>{
					item.shop.checked = false
					item.product.forEach(pItem =>{
						pItem.checked = false
					})
				})
			}
		}
		
		// 遍历该店铺下的每一件商品，修改checked值
		cartData.value[index].shop.checked = e
		cartData.value[index].product.forEach((item) =>{
			item.checked = e
		})
	})
	// 商品切换选择
	const handleGoodsChange = ((e, index, pIndex) =>{
		// 只能选择一家店铺商品付款，所以选择店铺时先将其他店铺反选掉
		// 当购物车存在多家店铺商品 并且有其他店铺商品选中 并且isAdmin为false的情况下
		let arr = []
		let Index
		// 遍历当前已选中的商家id
		cartData.value.forEach(item =>{
			item.product.forEach(pItem =>{
				if(pItem.checked){
					arr.push(pItem.shop_id)
				}
			})
		})
		if(arr.length > 0){
			// 判断已选中的商家id是否不等于当前选中的商家id,不同则清掉所有已选择的商家商品
			Index = arr.findIndex(item => item !== cartData.value[index].shop.shop_id)
			if(cartData.value.length > 1 && isAdmin.value === false && Index !== -1){
				cartData.value.forEach(item =>{
					item.shop.checked = false
					item.product.forEach(pItem =>{
						pItem.checked = false
					})
				})
			}
		}
		
		cartData.value[index].product[pIndex].checked = e
		// 遍历当前店铺的所有商品来判断是否全选该店铺商品
		let isAll = cartData.value[index].product.every(item => item.checked)
		cartData.value[index].shop.checked = isAll
	})
	// 删除的全选按钮，修改所以店铺商品状态
	const handleChangeAll = ((e) =>{
		cartData.value.forEach((item, index) => {
			handleShopChange(e, index)
		})
	})
	// 删除已选商品
	const handelDelGoods = (() =>{
		if (totalSum.value > 0) {
			// 获取 checked 为 true 的 cart_id
			const cartIds = cartData.value.flatMap(shop => 
			    shop.product.filter(product => product.checked).map(product => product.cart_id)
			);
			
			uni.showModal({
				title: '提示',
				content: '确定要删除选中的商品吗？',
				success: (res) => {
					if (res.confirm) {
						mallCartDelete({cart_list: cartIds}).then(res => {
							uni.showToast({
								title: '删除成功',
								icon: 'success',
								duration: 2000,
							})
							// 刷新页面
							getCartList()
						})
					}
				}
			});
		} else {
			uni.showToast({
				title: '请选择商品',
				icon: 'error',
				duration: 2000,
			})
		}
	})
	// 去支付
	const handelPay = (() =>{
		uni.$u.toast('请联系业务员购买宝乡通设备后即可购买该商品');
	})
	// 获取购物车数据
	const getCartList = (() =>{
		mallCartList().then(res =>{
			if(res.list.length <= 0) return
			// 处理返回来的购物车数据，方便渲染，将数据格式改为[{shop:{}, product:[]}，{shop:{}, product:[]}]
			cartData.value = res.list.map(item =>{
				return {
					shop:{
						checked: false,
						shop_name: item[0].shop_name,
						shop_id: item[0].shop_id,
						shop_image: item[0].shop_image
					},
					product: item
				}
			})
			cartData.value.forEach(item1 =>{
				item1.product.forEach(item2 =>{
					item2.checked = false
				})
			})
		}).catch(err =>{
			uni.$u.toast(err.msg);
		})
	})
</script>

<style>
	page{
		background-color: #f0f3f8;
	}
</style>
<style lang='scss' scoped>
    .box{
		.cart{
			.tip{
				padding: 20rpx;
				font-size: 28rpx;
				color: #a3a3a3;
				background-color: #f0f3f8;
			}
			.content {
				padding: 0rpx 20rpx;
				padding-bottom: 100rpx;
				.goods_item {
					padding: 20rpx;
					margin-bottom: 16rpx;
					background-color: #fff;
					box-sizing: border-box;
					border-radius: 15rpx;
			
					
					.merchants_name {
						display: flex;
			
						.org_name {
							font-size: 28rpx;
							font-family: PingFang SC, PingFang SC-Medium;
							font-weight: 500;
							text-align: LEFT;
							color: #202122;
						}
					}
			
					.goods_detail_item {
						padding: 25rpx 0rpx 20rpx 20rpx;
						display: flex;
						align-items: center;
						width: 100%;
						box-sizing: border-box;
						
			            .goods_detail_info {
							margin-left: 22rpx;
							display: flex;
							flex-direction: column;
							justify-content: space-between;
							flex: 1;
			
							.name {
								font-size: 28rpx;
								font-weight: 500;
								color: #202122;
							}
			
							.unit {
								margin: 10rpx 0rpx;
								display: inline-block;
								padding: 0rpx 8rpx;
								background: #f1f1f1;
								border-radius: 4rpx;
								font-size: 26rpx;
								line-height: 40rpx;
								color: #808388;
								box-sizing: border-box;
							}
			
							.price {
								display: flex;
								justify-content: space-between;
								align-items: flex-start;
								font-size: 30rpx;
								font-weight: 400;
								color: #fa5b07;
								
								::v-deep .uni-input-input{
									background-color: #fff;
								}
								::v-deep .u-number-box__plus{
									width: 20px;
								}
								::v-deep .u-number-box__minus{
									width: 20px;
								}
								::v-deep .u-icon__icon{
									font-size: 12px !important;
								}
							}
						}
					}
				}
			}
			.total {
				padding: 0rpx 32rpx;
				display: flex;
				justify-content: space-between;
				align-items: center;
				position: fixed;
				left: 0;
				bottom: 0px;
				z-index: 9;
				width: 750rpx;
				height: 90rpx;
				background: #fff;
				box-sizing: border-box;
			
				.check_all {
					
				}
			    .box11{
			    	width: 10rpx;
			    	height: 100%;
			    	opacity: 0;
			    }
				.result {
					display: flex;
					align-items: center;
			
					text:nth-child(1) {
						font-size: 26rpx;
						color: #808388;
					}
			
					text:nth-child(2) {
						margin-left: 13rpx;
						margin-right: 8rpx;
						font-size: 26rpx;
						color: #202122;
					}
			
					text:nth-child(3) {
						margin-right: 18rpx;
						font-size: 28rpx;
						color: #fa5b07;
					}
			
					.btn {
						width: 180rpx;
						height: 60rpx;
						background: #a3a3a3;
						border-radius: 30rpx;
						font-size: 26rpx;
						text-align: center;
						line-height: 60rpx;
						color: #ffffff;
					}
			
					.active {
						background-color: #fe8512;
					}
				}
			}
		}
		.cart_null{
			display: flex;
			align-items: center;
			flex-direction: column;
			justify-content: center;
			width: 100vw;
			height: 70vh;
			color: #a3a3a3;
			image{
				width: 450rpx;
				height: 450rpx;
			}
			view{
				font-size: 27rpx;
			}
		}
	}
</style>