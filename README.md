## 二维码扫描组件项目（QRScanner）

基于 **React + TypeScript** 的 Zion 平台二维码扫描组件库，提供网页端摄像头扫码能力，可快速集成到登录验证、活动签到、核销等场景中。

### 组件概览

- **组件名称**：`QRScanner`
- **适用平台**：Web（支持 Zion 编辑器内使用）
- **核心能力**：
  - 📷 实时调用摄像头进行扫码
  - 🎯 高精度二维码识别
  - 🎨 自带扫描框、遮罩和扫描线动画
  - 📱 自适应不同屏幕尺寸
  - 🔄 支持自动重扫，适合连续扫码场景

### 功能特点

- **实时摄像头扫描**：使用浏览器 MediaDevices API 获取前/后置摄像头画面  
- **高精度识别**：基于 jsQR 实现稳定的二维码解析  
- **友好提示 UI**：扫描框、四角高亮、扫描线、底部提示文案一体化展示  
- **可配置外观与交互**：扫描区域尺寸、样式、文案均可通过参数配置  
- **完善错误处理**：无权限、无设备等情况会有明确反馈，避免“黑屏”体验  

### 输入参数（PropData）

- `scanAreaSize: number` 扫描中心区域大小（正方形，单位 px，必填）  
- `enabled: boolean` 是否启用扫描（`false` 时关闭摄像头与扫描逻辑，必填，可以通过设置页面变量来控制）  
- `cameraIndex?: number` 摄像头选择（`0` = 前置摄像头，`1` = 后置摄像头，默认 `0`）  
- `borderRadius?: number` 扫描框圆角大小（px，默认 `16`）  
- `frameColor?: string` 扫描框主边框颜色，支持 `#ffffff` / `ffffff` / `FFFFFF` 等格式，自动规范为 6 位 16 进制（默认 `#ffffff`）  
- `frameWidth?: number` 扫描框主边框粗细（px，默认 `3`）  
- `cornerColor?: string` 四角高亮颜色（默认同 `frameColor`）  
- `cornerWidth?: number` 四角线条粗细（px，长度约为扫描框宽高的 20%，默认 `4`）  
- `maskOpacity?: number` 外层遮罩透明度，范围 `0–1`（默认 `0.5`）  
- `hintText?: string` 底部提示文案（默认 `请将二维码放入扫描框内`）  
- `hintTextColor?: string` 提示文字颜色（默认 `#ffffff`）  
- `hintFontSize?: number` 提示文字字号（px，默认 `16`）  
- `showScanLine?: boolean` 是否显示扫描线（默认 `true`）  
- `scanLineColor?: string` 扫描线颜色（默认同 `frameColor`）  

### 输出状态（StateData）

- `scanResult: State<string>` 扫描结果（二维码文本内容，需要绑定一个页面变量）

### 事件（Event）

- `onScanComplete`：当成功识别到二维码时触发，可在 Zion 中配置后续处理逻辑（可以获取到扫描到的结果）

### 在 Zion 中使用

1. 在 Zion 编辑器中导入本代码组件库并拖拽 `QRScanner` 到画布  
2. 在右侧属性面板中配置 `scanAreaSize`（建议 `300`）等输入参数  
3. 将 `scanResult` 绑定到业务变量，用于接收扫码结果  
4. 在 `onScanComplete` 中配置扫码完成后的业务流程（如跳转、查询、写入表单等）  

更多细节说明见组件内部文档：`QRScanner/src/components/QRScanner/README.md`。