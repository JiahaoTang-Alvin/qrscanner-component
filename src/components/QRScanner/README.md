# QRScanner - 二维码扫描组件

实时摄像头扫描二维码组件，支持高精度识别。

## 功能特点

- 📷 **实时摄像头扫描** - 自动调用设备摄像头进行实时扫描
- 🎯 **高精度识别** - 基于 jsQR 库，支持多种二维码格式
- 🎨 **简洁的扫描界面** - 带有扫描框和动画效果
- ⚡ **流畅的动画效果** - 扫描线动画，提升用户体验
- 📱 **响应式设计** - 自适应不同屏幕尺寸
- 🔄 **自动重扫** - 扫描成功后自动重新开始扫描

## 组件参数

### PropData（输入参数）

| 参数名 | 类型 | 必填 | 默认值 | 单位 | 说明 |
|--------|------|------|--------|------|------|
| scanAreaSize | number | 是 | - | px | 扫描中心区域大小（长宽一样） |
| enabled | boolean | 是 | true | - | 是否启用扫描（false 时关闭摄像头与扫描能力） |
| borderRadius | number | 否 | 16 | px | 扫描框圆角大小 |
| frameColor | string | 否 | `#ffffff` | - | 扫描框主边框颜色（支持 `#ffffff` / `ffffff` / `FFFFFF` 等，会自动规范为 6 位 16 进制） |
| frameWidth | number | 否 | 3 | px | 扫描框主边框粗细 |
| cornerColor | string | 否 | 同 `frameColor` | - | 四角高亮颜色（同样支持不带 `#` 的 16 进制写法） |
| cornerWidth | number | 否 | 4 | px | 四角线条粗细，长度会自动设置为扫描框宽高的约 20% |
| maskOpacity | number | 否 | 0.5 | 0–1 | 外层遮罩透明度，0 为完全透明、1 为完全不透明 |
| hintText | string | 否 | `请将二维码放入扫描框内` | - | 底部提示文案 |
| hintTextColor | string | 否 | `#ffffff` | - | 提示文字颜色（同样支持不带 `#` 的 16 进制写法） |
| hintFontSize | number | 否 | 16 | px | 提示文字字号 |
| showScanLine | boolean | 否 | true | - | 是否显示扫描线 |
| scanLineColor | string | 否 | 同 `frameColor` | - | 扫描线颜色（同样支持 `ffffff` / `FFFFFF` 等 16 进制格式） |
| useFrontCamera | boolean | 否 | false | - | 是否使用前置摄像头（false=后置；true=前置） |

### StateData（输出状态）

| 参数名 | 类型 | 说明 |
|--------|------|------|
| scanResult | State\<string\> | 扫描结果（二维码内信息） |

### Event（事件触发器）

| 事件名 | 说明 |
|--------|------|
| onScanComplete | 扫描完成时触发 |

## 使用示例

在 Zion 平台中：

1. **拖拽组件到画布**
2. **配置输入参数**：
   - scanAreaSize: 设置为 300（推荐值）
3. **绑定输出状态**：
   - scanResult: 绑定到需要接收扫描结果的变量
4. **配置事件**：
   - onScanComplete: 配置扫描完成后的处理逻辑

## 技术实现

- **二维码识别**：使用 jsQR 库进行高精度识别
- **摄像头调用**：使用 MediaDevices API 获取摄像头流
- **样式隔离**：使用 CSS Modules 避免样式冲突
- **性能优化**：使用 requestAnimationFrame 进行高效扫描

## 注意事项

1. **摄像头权限**：首次使用需要用户授权摄像头权限
2. **HTTPS 要求**：摄像头 API 需要在 HTTPS 环境下运行（本地开发除外）
3. **浏览器兼容性**：需要浏览器支持 MediaDevices API
4. **扫描距离**：建议二维码距离摄像头 10-30cm 以获得最佳识别效果

## 浏览器兼容性

- ✅ Chrome 53+
- ✅ Firefox 36+
- ✅ Safari 11+
- ✅ Edge 79+
- ✅ 移动端浏览器（iOS Safari 11+, Chrome Mobile）

## 更新日志

### v1.0.0 (2025-02-02)
- 🎉 初始版本发布
- ✨ 支持实时摄像头扫描
- ✨ 高精度二维码识别
- ✨ 美观的扫描界面和动画效果

