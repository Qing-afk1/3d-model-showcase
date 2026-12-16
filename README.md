# 3D 资产展示 · 3D Asset Showcase

五件 3D 资产：AI 生成的原始网格，在 Blender 里重制拓扑与材质，导出为网页可交互的 Draco GLB。

**在线预览** → https://qing-afk1.github.io/3d-model-showcase/

![紫电短刀 · 三视角重渲](renders/blade-render.png)

---

## 资产清单

| # | 资产 | 三角面 | 贴图 | 交付文件 |
|---|---|---|---|---|
| 01 | 紫电短刀 | 59 999 | 2048² × 4（PBR） | 1.63 MB GLB |
| 02 | 2B · 白裙 | 220 000 | 2048² × 3（PBR） | 2.80 MB GLB |
| 03 | 校服 · 设定稿 | — | 仅预览帧 | 概念稿，模型待导出 |
| 04 | 头像研习 | 200 000 | 2048² × 3（PBR） | 1.11 MB GLB |
| 05 | 小乔 · 高清重绘 | 302 506 | 独立面颈 2048 × 2560 + 身体 PBR | 3.85 MiB GLB |

四个资产可在网页里直接拖拽旋转、缩放；第 3 项只保留设定帧，交互槽已预留，源文件补齐后直接替换 `app.js` 中的 `poster` 字段即可。

## 05 · 小乔 · 高清重绘

![小乔 · 高清重绘](renders/xiaoqiao-render.png)

在原角色基础上重绘金紫虹膜、睫毛、眉毛、微笑和腮红，并为脸部与颈部建立独立 UV 和 2048 × 2560 无损贴图。面部进行轻微平滑，原始网格与可编辑形态键保留在本地 Blender 工程中。

- 网页版共 302,506 个三角面，其中脸颈 14,950 面保持完整，身体单独减面
- Draco 几何压缩，脸部 PNG 保留无损，身体 PBR 贴图采用 JPEG 压缩，GLB 为 3.85 MiB
- 独立影棚 HDR 提供柔和主光、补光与背部轮廓光
- 支持全身与面部特写切换，重置按钮恢复全身视角
- 原始头发、服装和姿态保留，生成网格的局部瑕疵仍可见

![脸部修改对比](renders/xiaoqiao-face-compare.png)

## 处理链路

```
生成端原始文件                73 MB / 200 万三角面 / 4096² 贴图
   ↓  Blender 导入 · PCA 摆正长轴 · 单位归一到米 · 原点居中
   ↓  Decimate Collapse 塌陷至目标面数（保留 UV 与材质槽）
   ↓  贴图重采样 4096² → 2048²
   ↓  Draco 压缩 + JPEG 质量 85 导出 GLB
常规资产交付                  1.1 – 2.8 MB / 6 – 22 万三角面
小乔使用独立脸部保留流程        3.85 MiB / 302,506 三角面
```

体积压缩约 96%，视口里仍是 PBR 材质，UV 未重排，贴图比例与朝向与原模型一致。

刀（01）另外做了长轴 PCA：原始网格是斜放在世界坐标里的，先算顶点协方差主轴，把刀身对齐 +X、刀面朝上、刀尖朝 +X，再应用变换并居中，导入引擎时不需要手工摆正。

## 页面

- 原生 `<model-viewer>` 组件，无框架、无构建步骤
- 字体与 model-viewer 自托管，Draco 解码器首次加载需要访问 gstatic CDN
- 窄屏自动改为上下布局，规格条折成单列
- `prefers-reduced-motion` 下关闭入场动效；按钮与索引项都有可见焦点样式

## 目录

```
index.html          页面结构
styles.css          样式
app.js              资产数据与视窗控制
assets/             GLB 模型、字体、model-viewer
renders/            预览图与设定帧
tools/optimize_asset.py   批量减面 + 贴图降采样 + Draco 导出脚本
```

## 本地运行

```bash
python -m http.server 8765
# 打开 http://127.0.0.1:8765/
```

直接双击 `index.html` 不行 —— GLB 通过 `fetch` 加载，`file://` 协议会被浏览器拦截。

## 重新生成资产

```bash
blender -b --factory-startup --python tools/optimize_asset.py -- \
  source.glb assets/output.glb 220000
```

参数依次是源文件、输出文件、目标三角面数。脚本会等比塌陷所有网格、把超过 2048 的贴图降采样，并以 Draco level 7 导出。
