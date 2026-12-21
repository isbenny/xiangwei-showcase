#!/bin/zsh
cd -- "${0:A:h}" || exit 1
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
base='http://127.0.0.1:17924'
ready() {
  curl --noproxy '*' -fs --max-time 1 "$base/status" | grep -q 'xiangwei-classroom-1.6'
}
if ready; then
  open "$base/#education"
  exit 0
fi
if ! command -v node >/dev/null || ! node -e 'process.exit(Number(process.versions.node.split(".")[0])<20?1:0)'; then
  echo "本机模式需要 Node.js 20 或更新版本。可直接打开 xiangwei-demo.html 使用离线版。"
  exit 1
fi
if [[ -f build.mjs && -f index.html ]]; then
  node build.mjs || exit 1
fi
if [[ ! -f xiangwei-demo.html ]]; then
  echo "缺少离线页面。请把演示包中的文件解压到同一个文件夹。"
  exit 1
fi
echo "请保留本窗口。关闭窗口可退出本机演示。"
exec node classroom-local.mjs --open
