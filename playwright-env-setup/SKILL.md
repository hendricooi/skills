---
name: playwright-env-setup
description: 为 Web 项目准备 Playwright 浏览器测试环境，运行页面冒烟、前后端联调和来自 Excel 或 Markdown 的业务回归用例，生成含断言结果和截图的测试报告。适用于请求配置浏览器自动化、执行网页测试或排查测试环境的场景。
---

# Playwright 网页测试

## 确定环境与范围

1. 从用户指定的项目根目录开始。优先读取 `.trae/config/env.json` 中已有的前端、后端、数据库和测试目录配置。显式指定的 `BASE_URL`、`API_URL` 优先。相对路径以项目根目录解析。配置缺失时，结合 Git 根目录、前端 `package.json` / `vite.config.*`、后端 `pom.xml` / `package.json`、生效的 Spring profile 和启动日志确认实际地址。不要输出配置全文或凭据。
2. 确定本次要验证的页面、操作、预期结果和目标环境。页面冒烟只需前端。联调用例另查 `/api` 代理和业务接口。通过 HTTP 探测后复用已有服务；受保护接口返回 401 只说明服务有响应，404 需要核对路由。确需启动服务时，使用已检查的项目启动脚本。Java 项目先找 Maven wrapper，再查 PATH、`MAVEN_HOME` / `M2_HOME`、`backend.maven_path`；Node 项目按 `package.json` 选择命令。仅停止本次启动的进程。
3. 确认 Node 和 npm 可运行，Node 版本符合项目锁定的 Playwright 包 `engines.node`。优先复用已有依赖。若缺少运行环境，在独立测试目录（默认 `.trae/test`）初始化本地 npm 包并安装 `playwright-core`，避免修改业务工程清单。如测试目录在 npm workspace 内，确保安装目标是独立测试包。Excel 用例按需加载项目认可的 XLSX 解析器；MySQL 断言按需使用 `mysql2/promise`。按实际数据源选驱动，H2 的 MySQL 兼容模式仍使用 H2 连接。

## 执行测试

**页面冒烟。** 在项目根目录调用技能自带的 `scripts/smoke.cjs`，将下例的 `<技能目录>` 替换为本文件所在目录，标题和按钮替换为页面的精确可访问名称。

```text
node "<技能目录>/scripts/smoke.cjs" --heading "账号登录" --button "登录工作台"
```

- 用 `BASE_URL` 或 `--url` 指定已确认的页面地址。脚本也可读 `.trae/config/env.json` 的 `frontend.url`。若配置用其他字段，探测后显式传入地址。`--root` 指定项目，`--test-dir` 指向已安装依赖的测试包。`--output` 指定报告父目录，脚本为每次运行新建子目录。
- 至少提供一个页面断言。脚本检查主文档 HTTP 成功状态与控件可见性，默认有头运行，`SLOWMO=300` 毫秒。自动化环境可设 `HEADLESS=true` 和 `SLOWMO=0`。按 Chrome、Edge、Playwright Chromium 顺序尝试。三者均不可用时，在安装了 `playwright-core` 的目录执行 `npx playwright-core install chromium`，然后重试。

**业务用例。** 先检查项目测试目录和 `package.json` 中已有的入口与参数。若存在 `run-playwright.js` 或 `run-from-excel.js`，核对支持的格式后运行。没有适用入口时，为所请求的用例在测试目录编写针对本项目的 Playwright 脚本。

1. 读取 Markdown 表格或 Excel 工作表，保留用例 ID、前置条件、角色、步骤和预期结果。把每一步映射到实际页面控件，每个预期结果落实为可观察断言。例如提交报修后读取新工单号，在列表按该工单号查询并核对状态。优先使用角色、标签或明确的测试标识定位，等待页面状态变化。
2. 根据用例需要使用 `BASE_URL`、`API_URL` 和环境提供的测试账号。涉及写入时使用约定的测试环境和数据；记录本轮创建的记录 ID，按用例约定清理。缺少账号、样本文件或隔离环境时，把受影响的用例记为 BLOCKED，继续其他独立用例。
3. 每个用例记录 PASS、FAIL 或 BLOCKED，附预期、实际、失败步骤及证据。业务断言不符为 FAIL，前置条件不足为 BLOCKED。对同次运行汇总到 `test-report.md`，截图放 `screenshots/`。使用唯一运行目录，遮盖敏感字段；不要把凭据、会话令牌或数据库连接串写入报告。交付时说明实际覆盖范围、未执行项和报告位置。