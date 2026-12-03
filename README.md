# 筑家手记

家庭装修工作台，支持按房屋记录施工进度、实际支出、地区报价和风格收藏。电脑和手机访问同一个服务地址，记录保存在服务端数据库。

## 从 GitHub 托管

在 [Netlify 导入项目](https://app.netlify.com/start)，选择 GitHub 和本仓库。仓库提供构建、函数与发布目录配置。家庭记录保存在站点级 Netlify Blobs，首次使用会创建空账本。

## 运行服务

需要 Node.js 24。运行 `node build.mjs`，然后运行 `node server.mjs`。本机访问地址为 `http://127.0.0.1:4173`。

## 部署

仓库内的 Dockerfile 会构建并启动工作台。容器监听 4173 端口。为单实例服务挂载可写的持久卷到 `/data`，设置 `PUBLIC_ORIGIN` 为用户实际访问的 HTTPS 源地址。SQLite 数据存储在 `/data/renovation.sqlite`。升级前备份此卷。

迁移已有工作台时，需单独迁移原数据库的 `family_records` 表，并核对各房屋的任务、完成日期和支出总额。任何拥有工作台链接的人都可以查看和修改记录。
