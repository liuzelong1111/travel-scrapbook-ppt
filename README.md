# 旅游手账 PPT · Travel Scrapbook PPT

面向 Codex 与支持 Agent Skills 的工作流。把旅行照片和行程做成可编辑的撕纸拼贴 PPT，适用于城市漫步、周末游、徒步、自驾和跨城多日游。

![乐山旅行手账封面示例](travel-scrapbook-ppt/assets/examples/leshan/01-cover.png)

## 开始使用

将 [travel-scrapbook-ppt](travel-scrapbook-ppt/) 整个文件夹导入支持 Agent Skills 的环境，保留内部目录结构。提供目的地、行程、照片和页数后，可以从下面的提示开始。

> 使用 $travel-scrapbook-ppt，把我的两日城市漫步路线与附件照片做成 4 页可编辑 PPT。包含封面、两天路线与预算，价格使用我提供的估算。

`SKILL.md` 是入口。主题包含米白纸纹、撕纸标签、手账花边、定位图钉和交通图标。照片可裁切成带透明边缘的独立 PNG，路线、时刻与账单保留为演示文稿中的可编辑对象。自带可选脚本，其中照片裁切脚本使用 Node.js 和 ImageMagick 7。

| 内容 | 入口 |
|---|---|
| Skill 指令 | [SKILL.md](travel-scrapbook-ppt/SKILL.md) |
| 版式与组件 | [页型、配色、字号和组件用法](travel-scrapbook-ppt/references/layout-patterns.md) |
| 时间与预算 | [逐段核算方法](travel-scrapbook-ppt/references/itinerary-and-budget.md) |
| 六张乐山示例 | [视觉示例目录](travel-scrapbook-ppt/references/visual-gallery.md) |
| 图文素材 | [素材来源与署名](travel-scrapbook-ppt/references/asset-credits.md) |

六张截图展示五页旅行手账结构，其中半山与金顶是同一页的两套案例。具体行程、时刻、费用须按目的地重新核对。公开发布仓库时，请按素材来源核对示例图中的第三方照片授权。

The package includes an editable-slide workflow, optional slide and photo utilities, reusable artwork, and six Leshan reference slides.
