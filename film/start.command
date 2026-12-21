#!/bin/zsh
set -e
cd "$(dirname "$0")"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! command -v node >/dev/null; then
  echo "请先安装 Node.js 22 或更高版本。"
  exit 1
fi
url=http://127.0.0.1:17935/film/
ready() { curl -fs --max-time 2 --noproxy '*' "$url" | grep -q '机械设计短视频工坊' }
if ready; then open "$url"; exit 0; fi
node local.mjs &
worker=$!
trap 'kill "$worker" 2>/dev/null || true' EXIT
for i in {1..20}; do
  if ready; then
    echo '请保留本窗口，按 Ctrl+C 结束。'
    open "$url"
    wait "$worker"
    exit 0
  fi
  sleep 0.25
done
echo "本地服务启动失败，请检查 17935 端口。"
exit 1
