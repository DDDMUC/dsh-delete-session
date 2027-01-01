# dsh-delete-session
- **拖到页脚删除** —— 把侧边栏里的对话直接拖到页脚那一条，整条变红并显示「松手删除「标题」」，松手即按「删除时询问」的设置走：开着就弹确认框，关着就直接删；多选模式下拖动仍是宿主的行排序，不会被接管

**DeepSeek Harness 会话删除插件 —— 在侧边栏会话菜单里直接删除会话。**

给 DSH Web 侧边栏的会话 `...` 菜单（重命名 / 分叉 / 归档）补上「删除会话」，并可选地把这个对话产出的文件一起收走。
删除默认进**系统回收站**，点错了能还原；想彻底抹掉就在设置里关掉那个开关。

[中文](#中文) · [English](#english)

---

## 中文

### 为什么需要它

DSH 侧边栏的会话菜单只有**重命名 / 分叉 / 归档**——归档只是把会话藏起来，**不删数据**；而插件全家桶里的「会话归档管理」在设置深处，删一个会话要跳好几个界面。

这个插件把「删除」放回你最常点的位置：会话行的 `...` 菜单。

### 特性

- **菜单内删除** —— 注册进宿主官方槽位 `sidebar.workspaces.session.menu.item`，紧挨「归档会话」下方多出「删除会话」；会话 ID 由宿主直接注入，永远作用于你点的那一行，**不会切换当前会话**
- **删除至系统回收站（默认开）** —— 会话日志、工作区记账与投影缓存一并进**系统回收站**：Windows 回收站、macOS 废纸篓、Linux 的 `gio trash`。删错了从回收站还原即可。设置页可以关掉它，关掉后就是**直接从硬盘移除，不可恢复**
- **对话框文案跟随开关** —— 勾选时写「并放进系统回收站」，取消勾选时写「永久删除…不可恢复」。你看到的永远是你实际会得到的
- **风险确认** —— 每次删除弹出确认对话框，显示会话标题与 ID。要不要弹这个框**只在设置页改**，弹窗里没有快捷勾选；**按住 Shift 点击**可以临时强制弹窗
- **子会话一起删** —— 子代理和侧边对话都是**独立会话**（独立目录、独立日志），父会话删掉后它们会变成孤儿留在磁盘上。现在删除对话时会处理它派生的子会话与侧边对话：默认「同时删除子会话」开启，一起删掉；关掉后弹窗列出子会话/侧边对话，由你勾选要删哪些（默认全选）
- **清理链与官方 delete 对齐** —— 删除完成后从 workspace 的 archive/pin 集合里移除这些会话，并广播 `workspace/session-deleted`；绑定到被删会话的定时任务会在删除前停止、删除后一并移除，会话列表、宿主缓存与 worktree 也会跟着清理
- **多选批量删除** —— 会话菜单「多选」进入选择模式：勾选多行后，侧边栏页脚那一行（官方 `sidebar.footer.action` 槽位）会出现操作条（「已选 N 个 / 取消 / 删除」），位置由宿主排列，退出选择模式即消失；点删除立即批量执行，被选中的行乐观隐藏、操作条实时显示进度，客户端 6 路并发、工作区记账串行；失败的行恢复显示并保持选中，方便重试；Esc 退出
- **产出文件隔离（可选，默认关闭）** —— 打开后，删除会话时还能把这个对话在工作目录里产出的文件**移进隔离夹**，而不是直接删掉；范围可选「仅新建」或「新建的和改过的」，模式可选「全部直接隔离」或「先列清单由你勾选」
- **跳过 git 仓库内的文件（默认开）** —— 在项目里干过活的对话，产出文件里往往就是项目源码。开启后仓库内的文件一律不碰，避免删一个对话把项目搬空
- **删除后回到新会话** —— 若删除的正是当前打开的会话，自动切到一个全新会话，而不是落到已不可用的邻居页
- **默认安全** —— 宿主路由仅限本机回环（回环 socket + 回环 Host 头 + 同源校验）；被 DSH 打开占用的会话会被明确拒绝（409），绝不与活跃写者竞争
- **三种语言** —— 菜单项、对话框与设置页跟随 DSH 界面语言（zh / en）；浏览器语言为 ru 时显示俄语（DSH 本身尚未提供 ru 界面，插件自带字典兜底）
- **零依赖** —— 不引入任何 DSH SDK，所有服务（`sessions` / `sessionPersistence` / `agents` / `workspaceRegistry` / `webServer`）都在调用时通过 cordis 上下文获取

### 安装

npm（推荐）：

```sh
dsh plugin --profile web add dsh-delete-session
```

或从 GitHub 直接安装：

```sh
dsh plugin --profile web add github:DDDMUC/dsh-delete-session
```

重启 `dsh web` 后生效。

### 使用

1. 鼠标移到侧边栏的会话行，点 `...`
2. 选择「删除会话」
3. 首次会弹确认框；不想再看到它，去插件管理页关掉「删除时询问」
4. 删错了：打开系统回收站，找到 `session-<id>` 与 `session-<id>.json`，还原即可
5. 批量：会话菜单 →「多选」→ 勾选多个 → 底部「删除」；Esc 或「取消」退出

### 设置项一览

插件管理页 → dsh-delete-session：

| 设置 | 默认 | 作用 |
| --- | --- | --- |
| 删除时询问 | 开 | 关掉后点菜单项直接删，不弹框（但产出文件选「先列清单」时仍会弹，清单只在对话框里） |
| **删除至回收站** | **开** | 开：进系统回收站，可还原。关：直接从硬盘移除，不可恢复 |
| 不处理产出文件 | 开 | 打开本项表示**不**处理产出文件，与旧版行为一致 |
| 产出文件默认全部进隔离夹 | 关 | 关：先列清单由你勾选；开：整批自动移走，不列清单也不扫描 |
| 范围：仅新建 / 新建的和改过的 | 仅新建 | 只动对话自己创建的文件，还是连它改写过的既有文件一起 |
| **跳过 git 仓库内的文件** | **开** | 仓库内的文件一律不碰 |
| **同时删除子会话** | **开** | 开：删对话时把它派生的子代理会话和侧边对话一起删掉。关：弹窗列出子会话/侧边对话，由你勾选 |
| 隔离夹保存位置 | 空（= `$DSH_HOME`） | 可手输、可点「选择文件夹…」调系统对话框、可点「打开」在资源管理器里定位 |

产出文件的每一行右侧有两个按钮：**打开所在文件夹**（在资源管理器里定位）和**删除这个文件**（去向跟随「删除至回收站」开关，开则进回收站，关则直接删除）。删除只对本次扫描列出的路径有效，请求里写别的路径会被宿主拒绝。

> 「选择文件夹…」用的是宿主自己的 `ctx.directoryPicker`：本地桌面弹系统对话框，远程/浏览式宿主自动退回页面内的目录列表。插件不再自带任何自绘或自编译的选择器。

### 删除之后文件在哪

| 平台 | 去处 |
| --- | --- |
| Windows | 系统回收站（`Microsoft.VisualBasic.FileIO.FileSystem` 的 SendToRecycleBin） |
| macOS | 废纸篓（Finder，经 `osascript`） |
| Linux | 桌面回收站（`gio trash`） |
| 以上不可用时 | `$DSH_HOME/session-trash-<时间戳>-<pid>-<序号>/`，手工搬回 |

顺序是**先 rename 到暂存区，再在后台送进回收站**：改路径是微秒级，而系统回收站操作要 ~600ms，所以界面不会等你。后台失败时文件仍在暂存区，不会丢。

**取消勾选「删除至回收站」后**，目录用 `rm` 直接移除，暂存区不留副本，回收站里也没有。

### 产出文件隔离

这一档**默认关闭**。打开后（插件管理页 → dsh-delete-session），删除会话时除了对话记录，还会处理**这个对话在工作目录里碰过的文件**：

| 范围 | 处理什么 |
| --- | --- |
| 仅新建的文件（默认） | 本对话自己创建的文件 |
| 新建的和改过的文件 | 再加上被本对话改写的**既有**文件 —— 移走它们会改变工作目录里原本的内容 |

- **移动，不删除**：文件进 `$DSH_HOME/purge-quarantine-<时间戳>/`，保留相对于工作目录的路径。每次删除**独占**一个新的隔离目录（同名已存在时自动让位），且**永不覆盖**已有文件
- **先算后动**：删除前由宿主端从会话日志重新推导清单；界面里勾选的结果只能缩小范围，不能扩大
- **「新建」怎么判定**：依据 `fs-observation-policy` 的不变量 —— `write` 覆盖既有文件前必须先成功 `read` 它，所以"首次写之前没有成功读过"就是新建。判定按**文件身份**而非路径拼写：软链接别名、Windows 上仅大小写不同的写法，都算同一个文件
- **四道安全过滤**：必须是普通文件、真实路径严格在工作目录内、不在 `$DSH_HOME` 内、必须仍然存在；被跳过的一律在对话框里列出原因
- **批量删除不走这一档**：只有单条删除会处理产出文件

### 与 dsh-session-relocate 协作（可选）

装了 [dsh-session-relocate](https://github.com/DDDMUC/dsh-session-relocate) 时，多选底栏会多出「移动」，可以把选中的会话整批搬到另一个工作区。

两边靠一组公开能力位对接，缺任一侧都只是少一个按钮，不影响删除：

- 本插件在 `apply()` 时设置 `window.__DSH_DELETE_SESSION__ = { supportsBulkMove: true }`，并派发 `dsh-session-delete:ready`
- relocate 据此隐藏自己那套批量入口，并暴露 `window.__DSH_SESSION_RELOCATE__.moveSelection(ids, { onProgress })`
- 返回值固定为 `{ canceled?, moved, failed, skipped, total, results }`；缺字段会被当作错误报出来，不做兜底猜测

### 速度

| 操作 | 耗时 |
| --- | --- |
| 删除（勾选回收站） | ~60 ms 返回，回收站在后台完成 |
| 删除（不勾选） | ~10 ms |
| 打开系统文件夹对话框 | ~120 ms（编译过的 helper），首次编译在插件加载时后台完成 |
| 产出文件扫描 | 1000 次工具调用的长会话约 20 ms |

两个 helper（选目录、送回收站）是首次使用时用 `csc.exe` 编译成小 exe 缓存在 `$DSH_HOME/cache/dsh-delete-session/`；插件加载时就后台编译好，第一次点击不用等。没有 `csc` 的机器自动回退到 PowerShell 路径，只是慢一些。

### 测试

```
node test/artifacts.host.test.js   # 59 项，宿主半
node test/checkbox.dom.test.js     # 67 项，客户端半
```

客户端测试把真实的 `src/client.js` 跑在一个可读的 DOM 实现上，经由**注册进槽位的组件**、它们渲染出的元素树、以及插件自己生成的 DOM 来驱动。宿主测试驱动真实的 `src/index.js`，覆盖"新建 vs 改过"的判定、每一道安全过滤、隔离移动保留目录结构、git 跳过、回收站与直接删除的分支。

两条测试都做过**变异验证**：把实现改回旧写法或改坏，对应断言必须变红。这一步抓出过几条"看起来测了、其实没测到"的地方（例如扫描请求里的字段、宿主侧的开关分支）。

### 已知限制

- **macOS 首次使用会请求 Finder 自动化权限**，拒绝后文件留在暂存目录，不会假装删掉
- 被 DSH 打开占用的会话：删除会自动等待写所有权释放（通常几秒）后完成；极少数仍被占用时提示稍后重试或重启 DSH
- 多选勾选框仍是对会话行的 DOM 装饰，依赖宿主 `data-row-key="session:<id>"`；核心 UI 若改名，多选会静默失效（**菜单与对话框不受影响**，它们走官方槽位）
- 产出文件清理默认关闭，打开后仍有几条边界：`bash` / `pwsh` 里创建的文件（`npm run build`、`git clone`、`> file`）**永远检测不到**；**目录永不移走**；清单上限 500 条；**没有还原界面**，隔离夹靠手工搬回
- 「新建 vs 改过」的判定依赖 `fs-observation-policy` 保持启用
- 批量删除（多选）**不**处理产出文件，也**不**处理子会话
- 暂存目录与隔离夹**没有自动清理**，会一直堆在 `$DSH_HOME` 下

### 兼容性

- **宿主半**在 DSH `0.2.1-rc.2` 上实测通过：回环 socket、Host 头、跨站 Origin 守卫、会话 ID 校验、405/404 路径
- **客户端半**在 DSH `0.2.1-rc.2` 上实测通过；槽位迁移后的版本已在浏览器里实跑
- 宿主链路对缺少服务的旧版本会退化为纯文件系统清理

如果这个插件帮到了你，欢迎给仓库点个 ⭐（[GitHub](https://github.com/DDDMUC/dsh-delete-session)）。

### License

MIT

---

## 修复记录

**（v0.5.0）** —— 批量删除也会列出产出文件清单，交给你勾。

- **问题**：产出文件功能开着、默认的「先询问」模式下，批量删一个文件都不处理 —— 删完才弹一句「这批会话的产出文件没有处理」（[#4](https://github.com/DDDMUC/dsh-delete-session/issues/4)）。v0.3.1 只修了「全部自动进隔离夹」那一半。
- **现在**：点「删除」先扫一遍选中会话，弹一个汇总清单 —— 按会话分组、可逐文件勾选、每个会话一行「已选 X/Y」、顶上还有「全选」。确认后每个会话带**自己的** `paths` 发请求，宿主把它跟自己派生的候选集取交集，**只能收窄不能放宽**。取消则什么都不删。
- **扫描是只读的**：4 路并发读会话日志，进度条照实显示 N/M。不给「超过 N 个就不问」的降级 —— 那会回到「不问就动文件」。
- **没有产出文件的会话照样列出**，写明「没有产出文件」，不隐藏。
- **两个模式不变**：功能关闭、或设成「全部自动进隔离夹」时仍然直接删，跟以前一样。
**（v0.4.0）** —— 「删完开一个新会话」变成可选，默认开，并改走宿主的 `startSession()`。

- **为什么会新建**：删掉当前打开的会话，主视图会停在一个已经不存在的会话上（合成器禁用，看着像删除失败）。v0.1.7 起，插件为此**去点侧栏的「新建会话」按钮** —— 那是用户入口，任何拦截新建的插件（命名、模板选择、预设工作区）都会被误伤。
- **改走宿主方法**：模拟点击靠猜 DOM（`button[class*="newSession"]`、`aria-label` 中英文各列一遍），宿主一改样式就静默失效。现在调 `uiWorkspace.startSession()`，语义明确、不依赖 UI 形状。
- **变成可选**：插件页多一个「删完打开一个新会话」，**默认勾选**。勾着 → 删完开一个新的（`startSession()`）；取消 → 主视图留空（`clearMain()`）。两种都走宿主自己的方法，谁也不猜按钮。
- **旧宿主兜底不变**：两个方法都拿不到时，才退回原来的按钮点击 + 重置指针 + reload，视图不会停在已删的会话上。
- **关于第三方插件**：勾选时 `startSession()` 仍会经过 dsh-session-namer 之类的包装 —— 那是**预期行为**，用户就是要新建，问名字是对的。不想看到就取消勾选（[#5](https://github.com/DDDMUC/dsh-delete-session/issues/5)）。
**（v0.3.3）** —— 删除当前会话不再顺手新建一个会话。

- **问题**：删掉正在看的那个会话之后，`leaveIfCurrent()` 会去侧边栏点「新建会话」按钮，好让主视图别停在那个禁用的合成器上。可那个按钮是**用户**新建会话的入口，凡是拦截「新建会话」的插件（命名弹窗、模板选择、预设工作区）都会跟着触发 —— 结果是「删了一个会话」被做成了「新建一个会话」（[#5](https://github.com/DDDMUC/dsh-delete-session/issues/5)）。
- **改用宿主的 `uiWorkspace.clearMain()`**：放掉主引用、释放 retain、把持久化的 `dsh.sessions.current` 一并复位、清空面板。宿主自己就用它表达「没有当前会话」—— 归档当前会话走它，`startSession` 拿不到工作区也走它。
- **顺带去掉两个副作用**：不再需要 `localStorage.removeItem('dsh.sessions.current')`（`clearMain` 已经复位），也不再需要 `location.reload()`。
- **旧宿主仍有兜底**：`uiWorkspace` 拿不到（或没有 `clearMain`）时才退回原来的按钮点击 + 重置指针 + reload，保证视图不会停在已删的会话上。服务本身经 `ctx.get` 查一次、拿不到再 `ctx.inject` 补挂。
**（v0.3.2）** —— 语言跟随 DSH 的界面语言，而不是操作系统。

- **问题**：插件的语言只认 `navigator.language`。OS 是英文、DSH 设成中文的用户，看到的是全英文界面，而且没有任何办法改（[#3](https://github.com/DDDMUC/dsh-delete-session/issues/3)）。
- **现在跟随宿主**：先读 `locale` 服务的 `getSnapshot().active`（`dsh-client-locale` 就是这么暴露当前语言的）；服务取不到就读 `document.documentElement.lang`（宿主每次切换都会把选择同步到这里）；两者都没有才退回浏览器语言。
- **宿主语言我们没收录时的落点**：DSH 自己还认识 ja/es/fr/de/pt。这些没有对应字典，宿主对它们也只会答英文，所以插件答英文 —— 而不是像原来那样直接从浏览器猜，猜不到就掉回中文。
- **菜单和底栏不能再分裂**：原来会话菜单对 zh/en 一律交给宿主翻译，只有俄语才用插件字典。跟随宿主语言之后这条规则会让同一种语言出现两个来源 —— DSH 设成英文时菜单英文、底栏和弹窗中文。现在统一先查插件字典，未收录的键才交给宿主。
- **切换语言即时生效**：订阅 `locale.subscribe()`，宿主改语言时底栏和弹窗跟着重渲染，不需要刷新页面。
**（v0.3.1）** —— 批量删除也会处理产出文件了。

- **批量删除原来完全不碰产出文件**：单删会带上 `quarantine`，批量那条却调 `postDelete(id)` 什么都不传，宿主按缺省当「不动文件」。于是用户明明开着「产出文件默认全部进隔离夹」，批量删时文件**原地留着**，而且没有任何提示——看起来像做了，其实没做。现在两条路径共用 `quarantinePlan()`。
- **批量也会报文件数**：「已删除 N 个会话，M 个文件已移入隔离夹」；有失败则分开报成功与失败数。原来是干巴巴一句「已删除 N 个会话」，看不出文件去哪了。
- **询问模式下批量会明说**：勾着「产出文件先询问」时批量删不了清单（100 个会话挨个弹窗不现实），所以文件确实没处理。现在补一句提示，告诉用户要么单个删、要么在插件页改成自动隔离——而不是让它静默过去。
- 顺带修了测试夹具跨用例串扰：批量成功后排的 2.5 秒 `settlePendingSoon` 定时器会活到下一个用例，用**旧插件的闭包**去装饰**新用例的 DOM**，导致三条毫不相关的用例随机变红。现在每条用例开始前清掉遗留定时器，连跑 5 次稳定。
**（v0.3.0）** —— 多选支持按工作区全选，也能一次选中全部会话。

- **两个全选框**：`工作区 N` 那一行多一个框，选中**所有**会话；每个工作区标题行（含「未分组」）各多一个框，只选中**该组**。点一下全选，再点一下清空。
- **分组归属从 DOM 读，不向宿主索取**：会话行与工作区标题行同属一个 `groupSection`，从标题行向上找容器再取子行即可。宿主给工作区行的外面还套了一层 `HoverCard` 的 `<span>`，所以不能只看 `parentElement`，要逐层向上，并在「这一层已经装着几个工作区」时停手——否则会把别组的会话一起卷进来。嵌套的 `div[role="group"]` 直接跳过。
- **半选状态**：组里只勾了几个时，组框显示 `−`（`aria-checked="mixed"`），而不是谎报全选或全不选。
- **位置在标签文字右边**：宿主把行尾操作区用 `margin-left:auto` 推到最右，直接 `appendChild` 会落到行的另一头；框插在 `[class*="_rowActions"]` 之前。工作区名是 `flex:1`，会把剩余宽度全部吃掉，所以框后面还要跟一条 `flex:1` 的间隔条，把数值/菜单/新建重新顶回行尾。
- **修饰过的元素不参与行点击**：多选的点击走 document 的 capture 阶段，框会长在工作区行里面，不加标记就会被当成「点了一行」而被吞掉。所有自建元素都带 `data-dsh-delete-session`，capture 监听先跳过它们。
- **不再自己触发自己**：装饰只在位置不对时碰 DOM，变更观察器也忽略自己插入的节点。原来每帧重插会把框从指针底下反复摘走，表现为「狂点十几次才中一次」。
- **不假设 `children` 是数组**：浏览器里它是 `HTMLCollection`，没有 `indexOf`，一次误用就让整趟装饰抛异常、框一个都不出现。
**（v0.2.9）** —— 俄语界面 + 修掉拖拽标签里的 `{name}`。

- **俄语（`ru`）**：来自社区贡献（[#1](https://github.com/DDDMUC/dsh-delete-session/pull/1)，作者 [@aleXela17](https://github.com/aleXela17)）。98 条词条与中英完全对齐，函数型条目仍然返回数字。DSH 自身没有 ru 语言包，所以俄语浏览器下插件字典优先于宿主翻译；中英路径不变，宿主仍是权威。
- **修掉拖拽标签的占位符**：`dropRelease` 模板是「松手删除「{name}」」，但插值参数表里没有 `name`，调用处又把标题当裸字符串传进去，于是三种语言都原样显示 `{name}`。现在传 `{ name }`，标题真正进到句子里。
**（v0.2.8）** —— 删除更快：退避改成指数，批量改成三阶段流水线。

- **lease 探测不再固定等 200ms**：活跃会话的第一次探测几乎必然 busy（detach 后 lease 由异步 retirement 释放），原来每条都要先付 200ms。现在 20 → 40 → 80 → 160 → 200（封顶不变），典型情况落在 20–40ms，最坏总等待从 2200ms 降到 1900ms。
- **批量删除改成跨会话的三阶段流水线**：停止+flush 全部 → 探测全部 lease（16 路，这些是纯等待）→ 清理+校验+摘记账（6 路，沿用实测饱和点）。原来三个阶段在每条会话内部串着跑、6 路一波，活跃会话的等待按波次排队。
- 单删与批量现在共用同一组阶段函数（`stopSession` / `requireWritable` / `retireSession`），不会再各写一份慢慢漂移。
**（v0.2.7）** —— 多选时按钮型页脚入口也让位。

- **`dsh-sidebar-declutter` 的「收起面板列表」不再压住底栏**：它的入口是裸 `<button>` 挂在 `sidebar.footer.action` 上，既没有 `data-dsh-plugin`，也没有 `_entryRow` 包装，原来的两条让位规则都命中不了它，于是它和底栏挤在同一行。新增 `> button:not([role="toolbar"])` 覆盖这种形状。
- 那条 `:not([role="toolbar"])` 不是装饰：底栏自己的根节点就是 `role="toolbar"`，去掉它的话，万一底栏根节点变成 `<button>`，多选时会把底栏连同取消按钮一起藏掉。
**（v0.2.6）** —— 会话 id 校验放宽 + 空会话按空状态处理。

- **会话 id 不再只认 UUID**：命名会话（例如 `bili-whale`，`~/.dsh/storages/<profile>/sessions/bili-whale.json`）是完全合法的会话，但这里的校验只接受 UUID 形式，于是对它的每个请求都被 400 拒掉 —— 面板上就是「状态加载失败，稍后重试。」。现在按 DSH 自己的语法（宿主侧 schema 就是 `z.string().min(1)`）放宽为 `/^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/`，仍然挡住 `/`、`\`、`..`、空白与控制字符。
- **查不到会话按空状态处理**：没有日志的会话（刚建的命名会话）返回空状态而不是 404 —— 面板正常加载、显示"没有可操作的内容"，日志一出现下一次刷新就接上。

---

## English

### Why you need it

The DSH sidebar session menu offers **Rename / Fork / Archive** — and archiving only hides a session, it does not delete data. The "session archive manager" in the settings deep-dive takes several screens per session.

This plugin puts **Delete** back where you already click: the session row's `...` menu.

### Features

- **Delete from the menu** — registered through the official `sidebar.workspaces.session.menu.item` slot, right under "Archive session". The session id is injected by the host, so it always targets the row you clicked and **never switches the open session**
- **Delete to the system trash (on by default)** — the session log, workspace accounting and projection cache go to the **system trash**: the Windows Recycle Bin, the macOS Trash, or `gio trash` on Linux. A wrong click is restored from the trash. The settings page can turn it off, and then the delete removes the files from the disk for good
- **The sentence matches the switch** — checked says "…and puts them in the system trash"; unchecked says "permanently deletes… cannot be undone". What you read is what you get
- **Confirmation dialog** — shows the session title and id. Whether a delete asks is changed on the plugin page only, never from the dialog; Shift-click forces the dialog back
- **Child sessions come along** — subagent sessions and side conversations are separate sessions (own directory, own log) and would be orphaned on disk. By default "Delete child sessions too" is on and they go with the conversation; turn it off and the dialog lists them (subagents and side conversations) for you to tick (all ticked by default)
- **Cleanup matches the official delete** — after deletion the ids are removed from the workspace archive and pin sets, and `workspace/session-deleted` is broadcast; scheduled tasks bound to the deleted sessions are stopped first and removed with them, and the session list, host caches and worktree clean up too
- **Multi-select batch delete** — enter selection mode from the session menu, tick rows, then Delete: rows hide optimistically, the bar reports progress, six requests run in parallel while workspace accounting stays serial, failures come back visible and still selected, Esc leaves
- **Produced-file quarantine (optional, off by default)** — when enabled, a delete also moves the files this conversation produced in its working directory into a quarantine folder instead of destroying them. Scope: files it created, or those plus files it rewrote. Mode: list them for you to tick, or move the whole set
- **Skip files inside git repositories (on by default)** — a conversation that worked in a project produces that project's source. With this on, nothing inside a repository is touched
- **Lands on a fresh session** — deleting the session you are looking at switches to a new one instead of an unusable neighbour page
- **Safe by default** — host routes are loopback-only (loopback socket, loopback Host header, same-origin check); a session the host still holds open is refused with 409 rather than raced
- **Three languages** — menu rows, dialog and settings follow the DSH UI language (zh / en), and a Russian browser gets Russian from the bundled dictionary even though DSH itself ships no ru locale
- **Zero dependencies** — no DSH SDK import; `sessions`, `sessionPersistence`, `agents`, `workspaceRegistry` and `webServer` are all resolved from the cordis context at call time

### Install

```sh
dsh plugin --profile web add dsh-delete-session
```

or straight from GitHub:

```sh
dsh plugin --profile web add github:DDDMUC/dsh-delete-session
```

Restart `dsh web` afterwards.

### Usage

1. Hover a session row in the sidebar and click `...`
2. Pick "Delete session"
3. Confirm; to stop seeing the dialog, turn off "Ask before deleting" on the plugin page
4. Deleted by mistake? Open the system trash, restore `session-<id>` and `session-<id>.json`
5. Batch: session menu → "Select multiple" → tick rows → Delete; Esc leaves

### Settings

Plugin manager → dsh-delete-session:

| Setting | Default | Effect |
| --- | --- | --- |
| Ask before deleting | On | Off deletes straight from the menu. Ask mode for produced files still opens the dialog, because the list lives there |
| **Delete to the system trash** | **On** | On: the trash, restorable. Off: removed from the disk for good |
| Do not handle produced files | On | Ticked means the produced-file feature is off and a delete behaves like the old version |
| Move every produced file automatically | Off | Off lists them for you to tick; on moves the whole set with no listing and no scan |
| Scope: created only / created and changed | created only | Whether files this conversation rewrote are included |
| **Skip files inside git repositories** | **On** | Nothing inside a repository is touched |
| **Delete child sessions too** | **On** | On: a delete also removes the subagent sessions and side conversations it spawned. Off: the dialog lists them and you tick the ones to delete |
| Quarantine folder | empty (= `$DSH_HOME`) | Typed, chosen with the system folder dialog, or opened in the file manager |

### Where the files go

| Platform | Destination |
| --- | --- |
| Windows | The Recycle Bin (`Microsoft.VisualBasic.FileIO.FileSystem`, SendToRecycleBin) |
| macOS | The Trash, through Finder via `osascript` |
| Linux | The desktop trash, through `gio trash` |
| None available | `$DSH_HOME/session-trash-<stamp>-<pid>-<n>/`, moved back by hand |

The order is **rename into a staging folder, then hand it to the trash in the background**: a rename costs microseconds while the shell's trash operation costs ~600 ms, so the UI never waits for it. If the background call fails the files simply stay staged.

**With "Delete to the system trash" unchecked**, the directory is removed outright: nothing staged, nothing in the trash.

### Produced-file quarantine

Off by default. When enabled, a delete also handles the files this conversation touched inside its working directory:

| Scope | What moves |
| --- | --- |
| Only files it created (default) | Files this conversation created |
| Created and changed | Plus pre-existing files it rewrote — moving them changes what was already there |

- **Moved, never deleted**: into `$DSH_HOME/purge-quarantine-<stamp>/`, keeping the path relative to the working directory. Every delete claims its own folder and never overwrites an existing file
- **Derived first, then moved**: the host re-derives the list from the session log; ticking in the dialog can only narrow it
- **How "created" is decided**: from the `fs-observation-policy` invariant — a `write` that overwrites must be preceded by a successful `read`, so "first write with no successful read before it" means created. Identity, not spelling: symlink aliases and case-only differences on Windows are the same file
- **Four safety filters**: a regular file, its real path strictly inside the working directory, outside `$DSH_HOME`, and still present. Anything skipped is listed with its reason
- **Batch delete never touches produced files**

### Interop with dsh-session-relocate (optional)

With [dsh-session-relocate](https://github.com/DDDMUC/dsh-session-relocate) installed, the multi-select bar gains a "Move" button that relocates the selected sessions to another workspace.

The two sides meet over public capability bits; either side missing just means one button fewer:

- This plugin sets `window.__DSH_DELETE_SESSION__ = { supportsBulkMove: true }` in `apply()` and dispatches `dsh-session-delete:ready`
- Relocate uses that to hide its own bulk entry and exposes `window.__DSH_SESSION_RELOCATE__.moveSelection(ids, { onProgress })`
- The result is fixed at `{ canceled?, moved, failed, skipped, total, results }`; missing fields are reported as an error rather than guessed

### Speed

| Operation | Cost |
| --- | --- |
| Delete (trash on) | returns in ~60 ms, the trash finishes in the background |
| Delete (trash off) | ~10 ms |
| System folder dialog | ~120 ms with the compiled helper; the first compile runs at plugin load |
| Produced-file scan | ~20 ms for a 1000-tool-call session |

Both helpers (folder picker, trash) are compiled once with `csc.exe` into `$DSH_HOME/cache/dsh-delete-session/` and reused. The compilation starts in the background when the plugin loads, so the first click does not pay for it. A machine without `csc` falls back to the PowerShell path — slower, same behaviour.

### Tests

```
node test/artifacts.host.test.js   # 59, host half
node test/checkbox.dom.test.js     # 67, client half
```

The client tests run the real `src/client.js` against a readable DOM, driven through the components it registers into slots, the element tree they render and the DOM the plugin produces. The host tests drive the real `src/index.js`: created-vs-changed classification, every safety filter, quarantine moving with directory structure, git skipping, and the trash/permanent branches.

Both suites are **mutation-checked**: reverting an implementation or breaking it must turn the matching assertions red. That step has caught several "looks tested, isn't" spots — the scan request field, and the host-side switch branch among them.

### Known limitations

- **macOS asks for Finder automation permission the first time**; denied, the files stay in the staging folder rather than pretending the delete happened
- A session the host holds open is waited for (usually seconds); in rare cases it asks you to retry or restart DSH
- The multi-select tick is still a DOM decoration on session rows and depends on `data-row-key="session:<id>"`. If core UI renames it, multi-select goes quiet (the menu and dialog are unaffected — they use official slots)
- Produced-file handling is off by default and still has edges: files created inside `bash` / `pwsh` (`npm run build`, `git clone`, `> file`) are **never detected**; **directories are never moved**; the list caps at 500; there is **no restore UI** — move files back from the quarantine by hand
- Created-vs-changed depends on `fs-observation-policy` staying enabled
- Batch delete does **not** handle produced files, and does **not** touch child sessions
- Staging and quarantine folders **are never cleaned up automatically**

### Compatibility

- **Host half** verified on DSH `0.2.1-rc.2`: loopback socket, Host header, cross-origin guard, session id validation, 405/404 paths
- **Client half** verified on DSH `0.2.1-rc.2`; the post-migration version has been exercised in a real browser
- Against older hosts that lack a service, the delete path degrades to plain filesystem cleanup

If this plugin helped, a ⭐ on [GitHub](https://github.com/DDDMUC/dsh-delete-session) is appreciated.

### License

MIT
