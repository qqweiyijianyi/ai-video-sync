# 素材目录契约清单（Asset Manifest）

本清单列出 [`../examples/Ep03Remake140s.tsx`](../examples/Ep03Remake140s.tsx) 中全部 `staticFile(...)` 与 `import` 依赖文件。制作新一期视频时，只需按此目录结构准备好对应文件并替换文件名，即可直接编译渲染。

---

## 一、推荐目录结构

```text
remotion-app/
├── src/
│   ├── data/
│   │   └── ep03FullCaptions.ts          # Whisper 生成的字幕 TS（见 scripts/build_captions.py）
│   └── components/
│       └── Ep03Remake140s.tsx           # 当期主合成组件
└── public/
    └── ep03_full/
        ├── mix_full_140s.wav            # 唯一总音轨（48kHz 立体声 PCM，由 build_audio_mix.py 生成）
        ├── pres_avatar_master_raw.mp4   # 全程 1:1 唇音同步人物圆框源片（360×360, 30fps, -g 1, 0调色）
        ├── hook_open_wipe.mp4           # 0:00 开场 4K 擦除（1920×1080, 30fps, -g 1）
        ├── comp_wide.mp4                # 2:35 全景前后对比（1440×810, 30fps, -g 1）
        ├── comp_web.mp4                 # 5:05 网图原片（1440×810, 30fps, -g 1）
        ├── comp_blur.mp4                # 7:15 放大噪点锯齿（1440×810, 30fps, -g 1）
        ├── comp_eye_full.mp4            # 9:45 全屏眼部修复（1920×1080, 30fps, -g 1）
        ├── pres_fs_15_27.mp4            # 15:10 真人全屏讲解（1920×1080, 30fps, -g 1, 0调色）
        ├── wf_nodes_lora.mp4            # 69:60 ComfyUI 底模与LoRA节点（1440×810, 30fps, -g 1）
        ├── wf_upload.mp4                # 87:60 上传图片与运行按钮（1440×810, 30fps, -g 1）
        ├── slider_full_15s.mp4          # 92:60 全屏 707% 滑块实录（1920×1080, 30fps, -g 1）
        ├── cloud_real_27s.mp4           # 113:20 云端 6 步实操（1920×1080, 30fps, -g 1）
        ├── last/                        # 每个 .mp4 必须有同名末帧静图（由 prep_media_clips.py last-frames 生成）
        │   ├── hook_open_wipe.jpg
        │   ├── comp_wide.jpg
        │   ├── comp_web.jpg
        │   ├── comp_blur.jpg
        │   ├── comp_eye_full.jpg
        │   ├── pres_fs_15_27.jpg
        │   ├── wf_nodes_lora.jpg
        │   ├── wf_upload.jpg
        │   ├── slider_full_15s.jpg
        │   ├── cloud_real_27s.jpg
        │   └── pres_avatar_master_raw.jpg
        ├── h3_node_clean.png            # 真人讲解页右侧 16:9 节点静图（1280×720）
        ├── verdict_4k_still.jpg         # 108s 实测结论页 4K 截图（1920×1080）
        └── cases/                       # 官方案例拆解独立素材图
            ├── multi_room.jpg           # 空房间原图
            ├── multi_item_1.jpg ~ 9.jpg # 9 件独立单品家具图
            ├── multi_result.jpg         # 最终客厅成图（3000×1682）
            ├── render_clay.jpg          # 灰白 3D 素模（1492×840）
            ├── render_photo.jpg         # 像素对齐电影剧照（1492×840）
            ├── map_2d.jpg               # 2D 游戏平面地图（1364×910）
            └── map_3d.jpg               # 第一视角 3D 画面（1620×910）
```

---

## 二、3 条素材规格铁律（踩过坑才定下来的规则）

1. **所有视频切片一律全帧内编码（`-g 1 -bf 0 -video_track_timescale 30000`）**：
   - Remotion 多进程并发随机跳帧渲染时，普通长 GOP 视频极易 seek 卡顿或偏帧；使用 [`../scripts/prep_media_clips.py`](../scripts/prep_media_clips.py) 统一转成 30fps 全帧内即可 100% 顺滑。
2. **人物圆框严禁拼接或跨时段挪用（`pres_avatar_master_raw.mp4`）**：
   - 直接用 `prep_media_clips.py avatar 人物录像.mp4 pres_avatar_master_raw.mp4 --crop 580:580:542:60 --size 360` 从原片 0 秒开始整段裁出，**零调色、零跳切、与音频 1:1 同步**；
   - 严禁把无口型片段或旧拼接版（如 `pres_avatar_full.mp4`）放进模板。
3. **包括人物圆框在内的每一条 `<Video>` 都必须走 `<Clip>` 防越界封装**：
   - 即使人物原片通常和音频等长，只要某期原片比成片短哪怕 `0.1 秒`（3 帧），结尾就会触发 `delayRender() timeout`；
   - 把 `pres_avatar_master_raw.mp4` 同样抽一张 `last/pres_avatar_master_raw.jpg` 并改用 `<Clip name="pres_avatar_master_raw" dur={...} />` 后，**全片 11 条视频 100% 受末帧静图托底保护，永不越界超时**。
