# 小猫钓鱼网页

点击池塘抛竿，帮小猫在 60 秒内钓到更多鱼。

## Gameplay

- 点击 `开始游戏` 后，点击池塘任意位置抛竿。
- 抛竿点靠近游动的小鱼即可得分。
- 60 秒结束后显示本局成绩。

## Local development

```bash
python3 -m http.server 8788
```

Open [http://localhost:8788](http://localhost:8788).

## Branch strategy

- `main`: production release branch
- `dev`: development branch for preview deployments

## Cloudflare Pages targets

- Production URL: `https://kitten-fishing-web.pages.dev`
- Dev preview URL: `https://dev.kitten-fishing-web.pages.dev`

## Copyright

Copyright (c) 2026
