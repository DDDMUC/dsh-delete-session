# Changelog

## 0.5.9

**修：多选时 dsh-declutter 的「收起面板列表」按钮又和底栏重叠。**

DSH 0.4.1-alpha.2 把 `sidebar.footer.action` 的每个插槽条目包进 `<div data-slot-item style="display:contents">`，条目变成插槽的孙子节点，原来的 `> button:not([role="toolbar"])` 直接子选择器再也匹配不到它。

- 新增规则：`body.dsdel-selecting [data-slot="sidebar.footer.action"] [data-slot-item] > :not([role="toolbar"]){display:none!important}`，隐藏插槽条目包装层里的非工具栏子节点；我们自己的底栏和 relocate 的底栏根节点都是 `role="toolbar"`，保持可见。
- 旧的无包装层规则保留，兼容更早的宿主。
- 补回归测试断言该规则存在。

## 0.5.8

**侧边对话随父会话一起删；清理链对齐官方 delete。**

- 删除集合包含 `origin: 'side'` 的侧边对话后代（与 subagent 一样按 `parentSession` 递归）；普通 fork / rewind 仍保留。
- 删除前广播 `workspace/session-stop`，删除后广播 `workspace/session-deleted`（只含真正删掉的 id）：schedule 插件据此停止并移除绑定定时任务，session controller / host-runner / worktree 等随之清理。
- 删除后从 workspace 的 archive/pin 集合中移除这些 id（`unarchiveSession` / `unpinSession`）。
- 对话框与设置页文案更新：子会话包含子代理与侧边对话；绑定到被删会话的定时任务会一并删除。
- README 修正「同时删除子会话」默认值（代码默认开，之前表格写关）。

## 0.5.7

**隐私：测试夹具不再借用真实盘符与真实格式的 UUID。**


把样例里借来的真实标识换掉：

- 测试夹具的 `E:` / `D:` 盘符改成 `X:`，内容与断言同步
- 三个真实格式的 UUID 换成明显合成的值
- `package.json` 的 author 统一为 `DDDMUC`
- 本包仓库的提交作者同步为 `DDDMUC`

**发布内容没有代码变化。**

## 0.5.6

**修「删除会话提示 loopback only」（#8）**。

### 问题

删除入口要求 **socket 必须是回环地址**，而且 **Host 必须是 localhost / 127.0.0.1 / ::1**。
只要 DSH 不是跑在 127.0.0.1 上 —— 局域网 IP、容器网桥、隧道后面 —— 点删除就是 403
`loopback only`，而界面上其他功能全都正常。

这不是 DSH 的限制。`@deepseek-ai/dsh-client-connection` 自己的 host fence 认三种来源：

> loopback、**监听器绑定的 IP 字面量**、或声明的 **`trustedHosts`** authority

本插件自造了一套比宿主更严的规则，于是把宿主允许的访问挡在了门外。

### 改法

删除仍有三道闸，但第一道改成跟随宿主：

1. **Host 必须是这个监听器应答的名字** —— loopback、`socket.localAddress`（即绑定地址），
   或 `ctx.get('connection').trustedHosts` 里声明过的 authority。带端口的条目按整个
   authority 比对，不带端口的按主机名比对；没有 connection 服务的老宿主退化为空列表。
2. **浏览器发来 Origin 时必须与 Host 相等** —— 防的是别的站点发起删除，这一条才是
   CSRF 闸门，原来那条地址判断不是。
3. **没有 Origin 的请求只允许来自回环** —— 页面不会这样发，所以那只能是脚本或代理；
   允许它们从局域网进来等于让任何能连上端口的东西静默清空会话。

### 顺带

`hostNameOf` 现在正确解析 `[::1]:3080` 这种带方括号的 IPv6 authority（原来 `split(':')`
会把开头的方括号当成主机名）。

### 验证

275 条测试全过，其中 11 条是这个 fence 的新测试。做过反向验证：把「必须回环」那条判断
放回去，5 条测试立刻失败。

感谢 @amgoing 的报告（#8）。

## 0.5.5

### 修：点多选复选框没反应，反而把会话打开了（#6 / #7）

多选的逐行点击靠一个 document 级捕获监听器，它**有意跳过所有插件自绘元素**（带
`data-dsh-delete-session` 标记），免得把工作区「全选」框的点击当成行点击。

「全选」框自己有 click 处理器，但**逐行复选框被漏掉了**：落在复选框上的点击被 guard 跳过，
于是继续冒泡到会话行，触发宿主的行 `onClick` —— 会话被打开，复选框却始终不勾选。

复选框是 18px 的圆、`cursor: pointer`，用户自然都会去点它，这个死区很容易撞上。

现在复选框有自己的处理器，和「全选」框同一模式：`stopPropagation` 拦住冒泡，
再按点击时刻的 `data-row-key` 勾选该行。

感谢 @crwnet 的报告与修复（#7）。

## 0.5.4

上一个发布的版本（详见 GitHub Releases）。
