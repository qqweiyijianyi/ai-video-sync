export interface Ep03CaptionCue { start: number; end: number; text: string; highlight?: string; }
export const EP03_FULL_CAPTIONS: Ep03CaptionCue[] = [
  {
    "start": 0.0,
    "end": 2.35,
    "text": "今天给大家看一个特别好用的"
  },
  {
    "start": 2.35,
    "end": 4.54,
    "text": "照片高清修复工作流",
    "highlight": "照片高清修复"
  },
  {
    "start": 5.07,
    "end": 7.33,
    "text": "平时像我们在网上的截图"
  },
  {
    "start": 7.33,
    "end": 9.25,
    "text": "旁边都是噪点跟锯齿",
    "highlight": "噪点跟锯齿"
  },
  {
    "start": 9.73,
    "end": 12.83,
    "text": "那么用这个工作流就可以直接修得清楚",
    "highlight": "工作流"
  },
  {
    "start": 12.83,
    "end": 14.73,
    "text": "而且连提示词都不用写",
    "highlight": "提示词"
  },
  {
    "start": 15.43,
    "end": 17.85,
    "text": "之所以修得这么细"
  },
  {
    "start": 17.85,
    "end": 21.85,
    "text": "底模用了 MiniMax 开源的 H3 Image",
    "highlight": "H3 Image"
  },
  {
    "start": 22.6,
    "end": 24.85,
    "text": "它的模型底子非常硬"
  },
  {
    "start": 24.85,
    "end": 27.36,
    "text": "生图和改图都可以使用"
  },
  {
    "start": 27.36,
    "end": 29.01,
    "text": "并且生图速度很快"
  },
  {
    "start": 29.01,
    "end": 30.74,
    "text": "6步就能生成图片",
    "highlight": "6步"
  },
  {
    "start": 30.78,
    "end": 32.22,
    "text": "而且不用外挂"
  },
  {
    "start": 32.22,
    "end": 33.18,
    "text": "放大模型"
  },
  {
    "start": 33.18,
    "end": 35.66,
    "text": "就能4K高质量的出图",
    "highlight": "4K"
  },
  {
    "start": 36.02,
    "end": 37.96,
    "text": "而且最多支持16张图片",
    "highlight": "16张"
  },
  {
    "start": 38.2,
    "end": 40.87,
    "text": "可以看到官方自己放了几个案例"
  },
  {
    "start": 40.87,
    "end": 41.9,
    "text": "一张空房间"
  },
  {
    "start": 42.26,
    "end": 43.34,
    "text": "加9个单品"
  },
  {
    "start": 43.34,
    "end": 45.14,
    "text": "家具直接拼成客厅"
  },
  {
    "start": 45.24,
    "end": 48.36,
    "text": "一张灰白的3D模直接修成真实的剧照"
  },
  {
    "start": 48.54,
    "end": 50.72,
    "text": "甚至给一张游戏平面地图"
  },
  {
    "start": 50.72,
    "end": 53.38,
    "text": "都生成了第一视角的3D画面"
  },
  {
    "start": 53.58,
    "end": 54.77,
    "text": "那顺便提醒一下"
  },
  {
    "start": 54.77,
    "end": 56.64,
    "text": "官方仓库模型有60个G",
    "highlight": "60个G"
  },
  {
    "start": 56.64,
    "end": 57.34,
    "text": "是满血的"
  },
  {
    "start": 57.34,
    "end": 60.06,
    "text": "那么我们自己用ComfyUI跑"
  },
  {
    "start": 60.1,
    "end": 61.83,
    "text": "直接下载ComfyUI官方"
  },
  {
    "start": 61.83,
    "end": 63.38,
    "text": "打包好的量化模型就好了",
    "highlight": "量化模型"
  },
  {
    "start": 63.6,
    "end": 66.54,
    "text": "如果你之前装过 MiniMax H3 模型",
    "highlight": "MiniMax H3"
  },
  {
    "start": 66.58,
    "end": 68.54,
    "text": "它的文本编码器都不用下载",
    "highlight": "文本编码器"
  },
  {
    "start": 68.54,
    "end": 69.44,
    "text": "可以直接用"
  },
  {
    "start": 69.62,
    "end": 71.19,
    "text": "那么现在我们回到工作流",
    "highlight": "工作流"
  },
  {
    "start": 71.19,
    "end": 72.98,
    "text": "里面的操作也是非常简单的"
  },
  {
    "start": 73.24,
    "end": 74.45,
    "text": "那么底模我们刚刚说了"
  },
  {
    "start": 74.45,
    "end": 76.1,
    "text": "是H3 Image这个模型",
    "highlight": "H3 Image"
  },
  {
    "start": 76.52,
    "end": 78.36,
    "text": "专门配置了一个修复照片的LoRA",
    "highlight": "LoRA"
  },
  {
    "start": 78.4,
    "end": 81.22,
    "text": "它主要是把压缩出来的方块去噪掉"
  },
  {
    "start": 81.66,
    "end": 83.34,
    "text": "把模糊的细节补回来"
  },
  {
    "start": 83.34,
    "end": 85.66,
    "text": "同时尽量不改变原来的人脸"
  },
  {
    "start": 85.92,
    "end": 87.5,
    "text": "而且我们连提示词都不用写",
    "highlight": "提示词"
  },
  {
    "start": 87.84,
    "end": 89.05,
    "text": "那么在这个节点"
  },
  {
    "start": 89.05,
    "end": 90.08,
    "text": "直接上传图片",
    "highlight": "上传图片"
  },
  {
    "start": 90.08,
    "end": 91.54,
    "text": "点击运行就可以了"
  },
  {
    "start": 92.67,
    "end": 93.28,
    "text": "跑完之后"
  },
  {
    "start": 93.28,
    "end": 94.59,
    "text": "我们拖动这个节点"
  },
  {
    "start": 94.65,
    "end": 96.59,
    "text": "在这里可以查看你的照片"
  },
  {
    "start": 96.59,
    "end": 98.25,
    "text": "它是否变得更清晰了"
  },
  {
    "start": 100.28,
    "end": 102.74,
    "text": "我们怼脸看一下他的眼睛，头发丝",
    "highlight": "眼睛"
  },
  {
    "start": 102.74,
    "end": 103.55,
    "text": "看他的细节"
  },
  {
    "start": 103.55,
    "end": 104.78,
    "text": "人物有没有走样"
  },
  {
    "start": 110.11,
    "end": 112.11,
    "text": "还是非常可以的这个模型",
    "highlight": "非常可以"
  },
  {
    "start": 113.53,
    "end": 115.22,
    "text": "那么这个工作流放到云端",
    "highlight": "工作流"
  },
  {
    "start": 115.22,
    "end": 116.53,
    "text": "大家点击云端入口",
    "highlight": "云端入口"
  },
  {
    "start": 116.95,
    "end": 119.26,
    "text": "在这里，云端启动"
  },
  {
    "start": 119.26,
    "end": 121.65,
    "text": "就会来到这个云端"
  },
  {
    "start": 121.67,
    "end": 122.87,
    "text": "然后点击启动镜像",
    "highlight": "启动镜像"
  },
  {
    "start": 122.87,
    "end": 123.55,
    "text": "登录之后"
  },
  {
    "start": 124.15,
    "end": 125.46,
    "text": "你选定其中一个显卡"
  },
  {
    "start": 125.46,
    "end": 126.41,
    "text": "点击创建应用",
    "highlight": "创建应用"
  },
  {
    "start": 126.77,
    "end": 127.83,
    "text": "来到这个页面"
  },
  {
    "start": 127.83,
    "end": 128.97,
    "text": "点击进入应用",
    "highlight": "进入应用"
  },
  {
    "start": 129.29,
    "end": 131.19,
    "text": "那么你就会进到这个界面里面"
  },
  {
    "start": 131.19,
    "end": 132.04,
    "text": "我们在左边"
  },
  {
    "start": 132.04,
    "end": 132.88,
    "text": "点击工作流",
    "highlight": "工作流"
  },
  {
    "start": 132.88,
    "end": 134.15,
    "text": "在这里看到一个"
  },
  {
    "start": 134.47,
    "end": 136.33,
    "text": "H3 Image照片修复",
    "highlight": "照片修复"
  },
  {
    "start": 136.33,
    "end": 138.71,
    "text": "点击它，就会来到这个工作流了",
    "highlight": "工作流"
  },
  {
    "start": 138.71,
    "end": 139.81,
    "text": "就可以使用了"
  }
];
