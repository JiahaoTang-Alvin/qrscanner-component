import { useRef, useEffect, useState, CSSProperties } from 'react';
import { EventHandler, State } from 'zvm-code-context';
import { BrowserMultiFormatReader } from '@zxing/library';
import styles from './style.module.scss';

// 三段式类型定义
export interface QRScannerPropData {
  /** 扫描中心区域大小（长宽一样，px为单位） */
  scanAreaSize: number;
  /** 是否启用扫描（true=开启摄像头，false=关闭摄像头） */
  enabled: boolean;
  /** 摄像头索引选择（0=前置，1=后置，2+=其他摄像头），默认为0 */
  cameraIndex?: number;
  /** 扫描框圆角大小（px为单位） */
  borderRadius: number;
  /** 扫描框主边框颜色（默认：#ffffff） */
  frameColor?: string;
  /** 扫描框主边框粗细（px，默认：3） */
  frameWidth?: number;
  /** 四角高亮颜色（默认：与 frameColor 一致） */
  cornerColor?: string;
  /** 四角线条粗细（px，默认：4；长度自动为扫描框宽高的 20%） */
  cornerWidth?: number;
  /** 外层遮罩透明度（0-1，默认：0.5） */
  maskOpacity?: number;
  /** 底部提示文案（默认："请将二维码放入扫描框内"） */
  hintText?: string;
  /** 提示文字颜色（默认：#ffffff） */
  hintTextColor?: string;
  /** 提示文字字号（px，默认：16） */
  hintFontSize?: number;
  /** 是否显示扫描线（默认：true） */
  showScanLine?: boolean;
  /** 扫描线颜色（默认：跟 frameColor 一致） */
  scanLineColor?: string;
}

export interface QRScannerStateData {
  /** 扫描结果（二维码内信息） */
  scanResult?: State<string>;
}

export interface QRScannerEvent {
  /** 扫描完成事件触发器 */
  onScanComplete?: EventHandler;
}

export interface QRScannerProps {
  propData: QRScannerPropData;
  propState: QRScannerStateData;
  event: QRScannerEvent;
}

/**
 * 将用户输入的颜色字符串「尽量」规范化为合法的 6 位 16 进制颜色：
 * - 自动补全前导 `#`
 * - 接受大小写混合的 6 位 hex（如 "ffffff" / "FFFFFF" / "Ff00Aa"）
 * - 其他格式（如 rgb() / 变量名）会原样返回，不做强制修改
 */
function normalizeHexColor(input?: string): string {
  if (!input) return '#ffffff';
  const raw = input.trim();

  // 兼容 "#ffffff" / "ffffff" / "#FFFFFF" / "FFFFFF"
  const hexMatch = raw.match(/^#?([0-9a-fA-F]{6})$/);
  if (hexMatch) {
    return `#${hexMatch[1].toLowerCase()}`;
  }

  // 其他形式（如 rgb(...) / var(--color)），直接返回原始字符串，交给浏览器处理
  return raw;
}

export function QRScanner({ propData, propState, event }: QRScannerProps) {
  const {
    scanAreaSize,
    enabled,
    cameraIndex = 0,
    borderRadius,
    frameColor = '#ffffff',
    frameWidth = 3,
    cornerColor,
    cornerWidth = 4,
    maskOpacity = 0.5,
    hintText = '请将二维码放入扫描框内',
    hintTextColor = '#ffffff',
    hintFontSize = 16,
    showScanLine = true,
    scanLineColor,
  } = propData;
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [error, setError] = useState<string>('');
  const [hasPermission, setHasPermission] = useState(false);
  const [isScanning, setIsScanning] = useState(true);
  const codeReaderRef = useRef<BrowserMultiFormatReader | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [torchEnabled, setTorchEnabled] = useState(false);

  useEffect(() => {
    console.log('📡 enabled/cameraIndex 变化，更新扫描状态', { enabled, cameraIndex });
    if (enabled) {
      // 摄像头方向变更时需要重启媒体流才能生效
      stopScanning();
      setIsScanning(true);
      startScanning();
    } else {
      stopScanning();
      setHasPermission(false);
      setIsScanning(false);
    }

    return () => {
      stopScanning();
    };
    // 仅依赖基础类型，符合 Zion hooks 规范
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, cameraIndex]);

  const startScanning = async () => {
    try {
      console.log('🎬 开始初始化扫描器，cameraIndex:', cameraIndex);
      // 已经在扫描中就不重复启动
      if (codeReaderRef.current && streamRef.current) {
        console.log('⏩ 扫描器已在运行，跳过重复启动');
        return;
      }

      // 创建扫描器实例（只创建一次）
      if (!codeReaderRef.current) {
        codeReaderRef.current = new BrowserMultiFormatReader();
      }
      const codeReader = codeReaderRef.current;

      console.log('📷 请求摄像头权限...');
      
      // 根据 cameraIndex 选择摄像头：0=前置(user)，1=后置(environment)
      const facingMode = cameraIndex === 0 ? 'user' : 'environment';
      const constraints: MediaStreamConstraints = {
        video: { facingMode },
        audio: false,
      };

      console.log(`📷 使用 facingMode: ${facingMode} (${cameraIndex === 0 ? '前置' : '后置'})`);

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      
      // 打印实际使用的摄像头信息
      const track = stream.getVideoTracks()[0];
      console.log('✅ 已获取媒体流，实际使用:', track.label);

      if (!videoRef.current) {
        throw new Error('video 元素尚未就绪');
      }

      // 将流绑定到 video 元素
      videoRef.current.srcObject = stream;
      videoRef.current.play().catch((err) => {
        console.warn('⚠️ 播放视频失败:', err);
      });

      setHasPermission(true);

      // 应用手电筒设置
      await applyTorchSetting(stream);

      // 使用 ZXing 解码
      await codeReader.decodeFromStream(
        stream,
        videoRef.current,
        (result, error) => {
          if (result) {
            console.log('🎉 扫描成功！二维码内容:', result.getText());
            handleScanSuccess(result.getText());
          }
          
          if (error && (error as any).name && (error as any).name !== 'NotFoundException') {
            console.warn('扫描错误:', error);
          }
        }
      );

      console.log('🔍 扫描器已启动，等待二维码...');
      
    } catch (err: any) {
      console.error('❌ 启动扫描器失败:', err);
      setError('无法访问摄像头：' + err.message);
    }
  };

  const applyTorchSetting = async (stream: MediaStream) => {
    try {
      const track = stream.getVideoTracks()[0];
      const capabilities = track.getCapabilities() as any;
      
      if (capabilities.torch) {
        await track.applyConstraints({
          advanced: [{ torch: torchEnabled } as any],
        });
      }
    } catch (err) {
      console.error('手电筒设置失败:', err);
    }
  };

  const toggleTorch = async () => {
    if (!streamRef.current) return;
    
    const newTorchState = !torchEnabled;
    setTorchEnabled(newTorchState);
    
    try {
      const track = streamRef.current.getVideoTracks()[0];
      const capabilities = track.getCapabilities() as any;
      
      if (capabilities.torch) {
        await track.applyConstraints({
          advanced: [{ torch: newTorchState } as any],
        });
      }
    } catch (err) {
      console.error('切换手电筒失败:', err);
      setTorchEnabled(!newTorchState);
    }
  };

  const stopScanning = () => {
    // 1. 停止 ZXing 连续解码
    if (codeReaderRef.current) {
      console.log('⏹️ 停止扫描器');
      codeReaderRef.current.reset();
      codeReaderRef.current = null;
    }

    // 2. 主动关闭浏览器摄像头流，真正熄灭摄像头指示灯
    const stream = streamRef.current || (videoRef.current?.srcObject as MediaStream | null);
    if (stream) {
      stream.getTracks().forEach((track) => {
        if (track.readyState === 'live') {
          track.stop();
        }
      });
      console.log('📷 媒体流已停止');
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    streamRef.current = null;
  };

  const handleScanSuccess = (text: string) => {
    console.log('📝 处理扫描结果:', text);
    setIsScanning(false);

    // 更新 State
    if (propState.scanResult) {
      console.log('✅ 更新 scanResult 状态');
      propState.scanResult.set(text);
    } else {
      console.warn('⚠️ scanResult 未绑定');
    }

    // 触发事件
    if (event.onScanComplete) {
      console.log('✅ 触发 onScanComplete 事件');
      event.onScanComplete(text);
    } else {
      console.warn('⚠️ onScanComplete 事件未配置');
    }

    // 停止扫描
    stopScanning();
    console.log('📷 摄像头已关闭');
  };

  return (
    <div className={styles.qrScannerContainer}>
      <video ref={videoRef} className={styles.qrScannerVideo} />

      {/* 设置按钮 */}
      <button 
        className={styles.settingsButton}
        onClick={() => setShowSettings(true)}
        aria-label="设置"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/>
          <circle cx="12" cy="12" r="3"/>
        </svg>
      </button>

      {hasPermission && (
        <div className={styles.qrScannerOverlay}>
          <div
            className={styles.scanArea}
            style={
              {
                width: scanAreaSize,
                height: scanAreaSize,
                borderRadius: borderRadius,
                // 通过 CSS 变量把圆角和样式配置传递给样式，保证边框和四角完全一致
                '--border-radius': `${borderRadius}px`,
                '--frame-color': normalizeHexColor(frameColor),
                '--frame-width': `${frameWidth}px`,
                '--corner-color': normalizeHexColor(cornerColor || frameColor),
                '--corner-width': `${cornerWidth}px`,
                '--mask-opacity': maskOpacity,
                '--hint-text-color': normalizeHexColor(hintTextColor),
                '--hint-font-size': `${hintFontSize}px`,
                '--scan-line-color': normalizeHexColor(scanLineColor || frameColor),
              } as CSSProperties & {
                '--border-radius': string;
                '--frame-color': string;
                '--frame-width': string;
                '--corner-color': string;
                '--corner-width': string;
                '--mask-opacity': number;
                '--hint-text-color': string;
                '--hint-font-size': string;
                '--scan-line-color': string;
              }
            }
          >
            {/* 四个角 */}
            <div 
              className={`${styles.corner} ${styles.cornerTopLeft}`}
            />
            <div 
              className={`${styles.corner} ${styles.cornerTopRight}`}
            />
            <div 
              className={`${styles.corner} ${styles.cornerBottomLeft}`}
            />
            <div 
              className={`${styles.corner} ${styles.cornerBottomRight}`}
            />

            {/* 扫描线 */}
            {isScanning && showScanLine && <div className={styles.scanLine} />}

            {/* 扫描框 */}
            <div 
              className={styles.scanFrame}
            />
          </div>

          <div className={styles.scanHint}>
            {hintText}
          </div>
        </div>
      )}

      {error && (
        <div className={styles.errorMessage}>
          <div className={styles.errorIcon}>⚠️</div>
          <div className={styles.errorText}>{error}</div>
        </div>
      )}

      {/* 设置弹窗 */}
      {showSettings && (
        <div className={styles.settingsModal} onClick={() => setShowSettings(false)}>
          <div className={styles.settingsContent} onClick={(e) => e.stopPropagation()}>
            <div className={styles.settingsHeader}>
              <h2>摄像头设置</h2>
              <button 
                className={styles.closeButton}
                onClick={() => setShowSettings(false)}
                aria-label="关闭"
              >
                ✕
              </button>
            </div>

            <div className={styles.settingsBody}>
              {/* 手电筒开关 */}
              <div className={styles.settingItem}>
                <label htmlFor="torchToggle">手电筒</label>
                <div className={styles.toggleWrapper}>
                  <button
                    id="torchToggle"
                    className={`${styles.toggleButton} ${torchEnabled ? styles.active : ''}`}
                    onClick={toggleTorch}
                  >
                    <span className={styles.toggleSlider} />
                    <span className={styles.toggleText}>
                      {torchEnabled ? '开启' : '关闭'}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
