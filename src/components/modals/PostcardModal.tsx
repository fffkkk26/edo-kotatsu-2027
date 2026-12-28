import React from 'react';

interface PostcardModalProps {
  dataUrl: string | null;
  onClose: () => void;
}

/**
 * 微信保存兼容 9:16 彩漫跨年纪念卡弹窗
 * - 直接渲染 <img src={dataUrl} />（无遮挡层），确保手机微信内「长按上方图片保存到相册」原生生效
 * - 桌面端同步提供一键下载高清 PNG 按钮
 */
export const PostcardModal: React.FC<PostcardModalProps> = ({ dataUrl, onClose }) => {
  if (!dataUrl) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C2740]/80 p-3 backdrop-blur-[2px] sm:p-5"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-manga-pop manga-panel relative flex max-h-[94dvh] w-full max-w-md flex-col items-center rounded-xl p-3.5 sm:p-5"
      >
        {/* 弹窗头部 */}
        <div className="mb-2.5 flex w-full items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-full bg-[#D95843]" />
            <h3 className="font-serif text-sm font-black tracking-wider text-[#2E2420] sm:text-base">
              2027 彩漫跨年纪念明信片
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭弹窗"
            className="flex h-7 w-7 items-center justify-center rounded-full border-[1.8px] border-[#2E2420] bg-[#FFFDF7] text-xs font-bold text-[#2E2420] active:scale-95"
          >
            ✕
          </button>
        </div>

        {/* 9:16 明信片原生 <img> 预览（开启默认长按呼出微信保存菜单！） */}
        <div className="manga-scroll flex w-full flex-1 justify-center overflow-y-auto rounded-lg border-[2px] border-[#2E2420] bg-[#EFE4CE] p-2">
          <img
            src={dataUrl}
            alt="2027 彩漫跨年纪念卡"
            style={{
              WebkitTouchCallout: 'default',
              userSelect: 'auto',
              WebkitUserSelect: 'auto',
            }}
            className="h-auto max-h-[68dvh] w-auto rounded shadow-md"
          />
        </div>

        {/* 手机微信长按提示 + 电脑端一键下载按钮 */}
        <div className="mt-3 flex w-full flex-col items-center gap-2">
          <div className="w-full rounded-md border-[1.6px] border-dashed border-[#D95843] bg-[#FFFDF8] px-3 py-1.5 text-center text-xs font-bold text-[#D95843]">
            手机 / 微信内请直接「长按上方图片」保存到相册
          </div>

          <div className="flex w-full items-center justify-between gap-2.5">
            <a
              href={dataUrl}
              download="2027-新年快乐-桂与熊的江户暖桌纪念卡.png"
              className="flex-1 rounded-full border-[2.2px] border-[#2E2420] bg-[#D95843] py-2 text-center text-xs font-black tracking-wider text-[#FFFDF7] shadow-[2.5px_2.5px_0_#2E2420] transition-transform hover:scale-[1.02] active:scale-95 sm:text-sm"
            >
              电脑端一键下载 PNG
            </a>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border-[2px] border-[#2E2420] bg-[#FFFDF7] px-4 py-2 text-xs font-bold text-[#2E2420] active:scale-95"
            >
              返回
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
