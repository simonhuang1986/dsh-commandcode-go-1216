# NOTICE / 来源与版权声明

This project (`dsh-commandcode-go-1216`) is a derivative work based on
[`jiesou/dsh-commandcode-go-provider`](https://github.com/jiesou/dsh-commandcode-go-provider),
licensed under the MIT License (Copyright (c) 2026 jiesou).

Modifications by simonhuang1986:

- adapt the transport to the official Command Code CLI 1.95+ `/v1/generate` protocol with CLI identity headers;
- keep `/alpha/generate` as an opt-in legacy fallback (`apiMode: legacy`);
- add related configuration fields (`apiMode`, `cliVersion`, `cliSurface`, `projectSlug`, `tasteLearning`);
- update package metadata, documentation, and error mapping.

The original project is itself a port of
[`brent-weatherall/opencode-commandcode-provider`](https://github.com/brent-weatherall/opencode-commandcode-provider).
All original copyrights and licenses remain with their respective authors.

If you believe this repository infringes your rights, please contact
[simonhuang1986](https://github.com/simonhuang1986) and the issue will be addressed promptly.

---

本项目基于 [jiesou/dsh-commandcode-go-provider](https://github.com/jiesou/dsh-commandcode-go-provider)
二次开发，原项目采用 MIT License（Copyright (c) 2026 jiesou）。

主要修改：

- 适配官方 Command Code CLI 1.95+ 的 `/v1/generate` 协议与 CLI 身份头；
- 保留 `/alpha/generate` 作为可选的 `legacy` 回退（`apiMode: legacy`）；
- 新增相关配置项（`apiMode`、`cliVersion`、`cliSurface`、`projectSlug`、`tasteLearning`）；
- 更新包元数据、文档与错误映射。

原项目版权归原作者所有；如本项目内容涉及侵权，请联系
[simonhuang1986](https://github.com/simonhuang1986) 处理。
